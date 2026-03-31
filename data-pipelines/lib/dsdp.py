import mimetypes
import marimo as mo
import requests
from requests import Response
from pathlib import Path
from io import BytesIO
from zipfile import ZipFile
import yaml
from datetime import datetime
from shutil import rmtree
import re
from urllib.parse import unquote, urlparse
import duckdb
import polars as pl


def ensure_dir(path: Path) -> Path:
    path.mkdir(parents=True, exist_ok=True)
    return path


class Pipeline:
    def __init__(self, script_path: Path | str):
        script_path = Path(script_path)

        project_path = Path(script_path)
        while not (project_path / 'pyproject.toml').exists():
            if project_path.parent.stem == 'pipelines':
                self.name = project_path.stem
            project_path = project_path.parent
        self.project_path = project_path

        self.stage = script_path.stem
        self.data_dir = ensure_dir(self.project_path / "data" / self.name)

    def __str__(self):
        return f"{self.name}__{self.stage}"


class Dataset:
    def __init__(self, pipeline: Pipeline, layer: str, dataset: str):
        self.pipeline = pipeline
        self.layer = layer
        self.dataset = dataset

    def __str__(self):
        return f"{self.pipeline.name}.{self.layer}.{self.dataset}"

    def get_dir(self) -> Path:
        dataset_dir = ensure_dir(self.pipeline.data_dir / self.layer / self.dataset)
        return dataset_dir

    def get_metadata_file(self) -> Path:
        metadata_file = self.pipeline.data_dir / self.layer / f"{self.dataset}.yaml"
        metadata_file.touch()
        return metadata_file

    def read_metadata(self) -> dict[str, str]:
        with open(self.get_metadata_file(), "r") as f:
            return yaml.safe_load(f) or {}

    def persist_metadata(self, metadata: dict[str, str]) -> dict[str, str]:
        with open(self.get_metadata_file(), "w") as f:
            yaml.dump(metadata, f, sort_keys=False)

        return metadata

    def get_database_path(self) -> Path:
        return ensure_dir(self.pipeline.data_dir / self.layer) / f"{self.layer}.duckdb"

    def get_database(self) -> duckdb.DuckDBPyConnection:
        return duckdb.connect(database=str(self.get_database_path()))

    def persist_table(self, table_df: pl.DataFrame):
        with self.get_database() as con:
            con.execute(f"DROP TABLE IF EXISTS {self.dataset}")
            con.execute(f"CREATE TABLE {self.dataset} AS SELECT * FROM table_df")
            con.execute("DROP TABLE IF EXISTS enriched_names")

    def read_table(self) -> pl.DataFrame:
        with self.get_database() as con:
            return con.sql(f"SELECT * FROM {self.dataset}").pl()

class Source:
    metadata = {}
    timeout_metadata = 60
    timeout = 60 * 10

    def update(self, dataset: Dataset):
        target_dir = dataset.get_dir()
        self.fetch_metadata()
        if self.needs_update(dataset.read_metadata()):
            target = self.fetch(target_dir)
            dataset.persist_metadata(self.metadata)
            return mo.md(f"Downloaded {dataset} dataset to `{target.relative_to(dataset.pipeline.data_dir)}`")
        else:
            # TODO target
            return mo.md(f"Latest {dataset} dataset already in `{target_dir.relative_to(dataset.pipeline.data_dir)}`")

    def fetch_metadata(self) -> dict[str, str]:
        # TODO log warning: not implemented
        return self.metadata

    def needs_update(self, previous_metadata: dict[str, str]) -> bool:
        if not self.metadata.get("last_modified") and not int(self.metadata.get("content_length") or "0"):
            return True

        if self.metadata.get("last_modified", "") > previous_metadata.get("last_modified", ""):
            return True
        if int(self.metadata.get("content_length") or "0") > int(previous_metadata.get("content_length") or "0"):
            return True

        return False

    def fetch(self, target_dir: Path) -> Path:
        if "downloaded_at" in self.metadata:
            del self.metadata["downloaded_at"]
        if target_dir.is_dir():
            rmtree(target_dir)
        target_dir.mkdir(parents=True, exist_ok=True)

        target = self._do_fetch(target_dir)

        self.metadata["downloaded_at"] = datetime.now().isoformat()

        return target

    def _do_fetch(self, target_dir: Path) -> Path:
        raise NotImplementedError()


class HttpSource(Source):
    def __init__(self, url: str):
        self.url = url
        self.metadata = {
            "url": url,
        }

    def fetch_metadata(self) -> dict[str, str]:
        headers = requests.head(self.url, timeout=self.timeout_metadata).headers

        self.metadata["last_modified"] = headers.get("Last-Modified", "")
        self.metadata["content_length"] = headers.get("Content-Length", "")
        self.metadata["content_type"] = headers.get("Content-Type", "")

        return self.metadata

    def needs_update(self, previous_metadata: dict[str, str]) -> bool:
        if not self.metadata.get("last_modified") and not int(self.metadata.get("content_length") or "0"):
            return True

        if self.metadata.get("last_modified", "") > previous_metadata.get("last_modified", ""):
            return True
        if int(self.metadata.get("content_length") or "0") > int(previous_metadata.get("content_length") or "0"):
            return True

        return False

    def _do_fetch(self, target_dir: Path) -> Path:
        response = requests.get(self.url, timeout=self.timeout)
        response.raise_for_status()

        target = target_dir / self._propose_filename(response)

        with open(target, "w") as f:
            f.write(response.text)

        return target

    def _propose_filename(self, response: Response) -> Path:
        filename = self._extract_filename_from_content_disposition(
            response.headers.get("Content-Disposition")
        )

        if not filename:
            filename = Path(
                unquote(
                    Path(
                        urlparse(self.url).path
                    ).name
                )
            )

        if not filename.suffix:
            for content_type in response.headers.get("Content-Type", "").split(";"):
                if ext := mimetypes.guess_extension(content_type):
                    filename = filename.with_suffix(ext)
                    break

        return filename

    def _extract_filename_from_content_disposition(self, content_disposition: str | None) -> Path | None:
        if not content_disposition:
            return None

        # RFC 6266 filename*= support
        filename_star = re.search(r"filename\*\s*=\s*([^']*)''([^;]+)", content_disposition)
        if filename_star:
            return Path(unquote(filename_star.group(2)))

        # Basic filename=
        filename = re.search(r'filename\s*=\s*"?(?P<name>[^";]+)"?', content_disposition)
        if filename:
            return Path(filename.group("name"))

        return None


class HttpZipSource(HttpSource):
    def _do_fetch(self, target_dir: Path) -> Path:
        response = requests.get(self.url, timeout=self.timeout)
        response.raise_for_status()

        with ZipFile(BytesIO(response.content)) as zip_file:
            zip_file.extractall(target_dir)

        return target_dir
