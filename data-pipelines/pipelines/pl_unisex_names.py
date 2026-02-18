# /// script
# dependencies = [
#     "altair==6.0.0",
#     "icecream==2.1.10",
#     "marimo",
#     "polars==1.38.1",
#     "pydantic-ai==1.60.0",
#     "pyyaml==6.0.3",
#     "requests==2.32.5",
# ]
# requires-python = ">=3.12"
# ///

import marimo

__generated_with = "0.19.11"
app = marimo.App(width="medium")


@app.cell(hide_code=True)
def _(mo):
    mo.md(r"""
    # Scaffolding
    """)
    return


@app.cell
def _():
    import marimo as mo
    import polars as pl
    import requests
    import os
    from pathlib import Path
    from io import BytesIO
    from zipfile import ZipFile
    from icecream import ic
    import yaml
    from datetime import datetime
    import re
    from shutil import rmtree
    import altair as alt

    # TODO logger
    return (
        BytesIO,
        Path,
        ZipFile,
        alt,
        datetime,
        mo,
        pl,
        re,
        requests,
        rmtree,
        yaml,
    )


@app.cell
def _(Path):
    class Pipeline:
        def __init__(self, filepath: str):
            self.name = Path(filepath).stem
            self.data_dir = Path(filepath).parent.parent / "data" / self.name
            self.data_dir.mkdir(parents=True, exist_ok=True)

    pipeline = Pipeline(__file__)
    return Pipeline, pipeline


@app.cell
def _(Path, Pipeline, yaml):
    class Dataset:
        def __init__(self, pipeline: Pipeline, layer: str, dataset: str):
            self.pipeline = pipeline
            self.layer = layer
            self.dataset = dataset

        def get_dir(self) -> Path:
            dataset_dir = self.pipeline.data_dir / self.layer / self.dataset
            dataset_dir.mkdir(parents=True, exist_ok=True)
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

    return (Dataset,)


@app.cell(hide_code=True)
def _(mo):
    mo.md(r"""
    # Fetch the PESEL dataset
    """)
    return


@app.cell
def _(BytesIO, Dataset, Path, ZipFile, datetime, mo, requests, rmtree):
    class HttpSource:
        def __init__(self, url: str):
            self.url = url
            self.metadata = {
                "url": url,
            }

        def update(self, dataset: Dataset):
            target_dir = dataset.get_dir()
            self.fetch_metadata()
            if self.needs_update(dataset.read_metadata()):
                self.fetch(target_dir)
                dataset.persist_metadata(self.metadata)
                # TODO generic
                return mo.md(f"Downloaded and extracted PESEL names dataset to `{target_dir}`")
            else:
                # TODO generic
                return mo.md(f"Latest PESEL dataset already in `{target_dir}`")


        def fetch_metadata(self) -> dict[str, str]:
            headers = requests.head(self.url).headers

            self.metadata["last_modified"] = headers.get("Last-Modified", "")
            self.metadata["content_length"] = headers.get("Content-Length", "")
            self.metadata["content_type"] = headers.get("Content-Type", "")

            return self.metadata

        def needs_update(self, previous_metadata: dict[str, str]) -> bool:
            # if not self.metadata.get("downloaded_at"):
            #     return True

            if not self.metadata.get("last_modified") and not int(self.metadata.get("content_length") or "0"):
                return True

            if self.metadata.get("last_modified", "") > previous_metadata.get("last_modified", ""):
                return True
            if int(self.metadata.get("content_length") or "0") > int(previous_metadata.get("content_length") or "0"):
                return True
            return False

        def fetch(self, target_dir: Path) -> Path:
            if target_dir.is_dir():
                rmtree(target_dir)
            target_dir.mkdir(parents=True, exist_ok=True)

            response = requests.get(self.url)
            response.raise_for_status()

            self._do_fetch(response, target_dir / "data.json")  # TODO

            self.metadata["downloaded_at"] = datetime.now().isoformat()

            return target_dir

        # TODO type
        def _do_fetch(self, response, target: Path):
            with open(target, "w") as f:
                f.write(response.text)

    class HttpZipSource(HttpSource):
        # TODO type
        def _do_fetch(self, response, target: Path):
            with ZipFile(BytesIO(response.content)) as zip_file:
                zip_file.extractall(target)

    return HttpSource, HttpZipSource


@app.cell
def _(Dataset, HttpZipSource, pipeline):
    raw_pesel_names = Dataset(pipeline, "raw", "pesel_names")
    pesel_source = HttpZipSource("https://api.dane.gov.pl/datasets/1667,lista-imion-wystepujacych-w-rejestrze-pesel-osoby-zyjace/resources/files/download")
    pesel_source.update(raw_pesel_names)
    return (raw_pesel_names,)


@app.cell
def _(Dataset, HttpSource, pipeline):
    raw_neutral_names = Dataset(pipeline, "raw", "neutral_names")
    neutral_names_source = HttpSource("https://zaimki.pl/api/names")
    neutral_names_source.update(raw_neutral_names)
    return (raw_neutral_names,)


@app.cell(hide_code=True)
def _(mo):
    mo.md(r"""
    # Ingest PESEL raw
    """)
    return


@app.cell
def _(Path, pl, raw_pesel_names, re):
    def parse_folder_name(folder_name: str) -> tuple[str, str, str, str]:
        # Extract gender
        gender = "M" if "meskich" in folder_name else "F"

        # Extract full date
        date_match = re.search(r"stan na (\d{2}\.\d{2}\.\d{4})", folder_name)
        date_str = date_match.group(1) if date_match else "unknown"

        # Extract name type
        name_type = "given" if "pierwsze" in folder_name else "middle"

        return gender, name_type, date_str

    def ingest_pesel_data(raw_dir: Path) -> pl.DataFrame:
        data_frames = []

        for folder in raw_dir.iterdir():
            if not folder.is_dir():
                continue

            gender, name_type, date_str = parse_folder_name(folder.name)

            # Find CSV file in the folder
            csv_file = next((f for f in folder.iterdir() if f.suffix == ".csv"), None)
            if not csv_file:
                continue

            # Read CSV and add metadata columns
            df = pl.read_csv(csv_file, infer_schema_length=1000)
            df = df.with_columns(
                pl.lit(gender).alias("gender"),
                pl.lit(date_str).alias("date"),
                pl.lit(name_type).alias("name_type"),
                pl.lit(folder.name).alias("_source_folder")
            )

            data_frames.append(df)

        return data_frames



    pesel_data = ingest_pesel_data(raw_pesel_names.get_dir())
    return (pesel_data,)


@app.cell
def _(pesel_data, pl):
    def normalise_pesel_file(df: pl.DataFrame) -> pl.DataFrame:
        name_col = None
        count_col = None

        for col in df.columns:
            if col.upper() in ['IMIĘ_PIERWSZE', 'IMIĘ PIERWSZE', 'IMIĘ 1', 'IMIĘ DRUGIE', 'IMIĘ_DRUGIE']:
                name_col = col
            elif col.upper() in ['LICZBA WYSTĄPIEŃ', 'LICZBA_WYSTĄPIEŃ', 'LICZBA', 'Liczba']:
                count_col = col

        if not name_col or not count_col:
            raise Exception(f"Cannot determine columns out of: {df.columns}")

        return (
            df.rename({
                name_col: "name",
                count_col: "count"
            })
            .with_columns(
                pl.col("name").str.to_uppercase().alias("name"),
                pl.col("date")
                    .str.strptime(pl.Date, "%d.%m.%Y", strict=False)
                    .dt.year()
                    .alias("year"),
            )
            .select([
                "year", "name", "gender", "name_type", "count", "_source_folder"
            ])
        )

    normalised_pesel_names = pl.concat([normalise_pesel_file(df) for df in pesel_data], how="vertical")
    normalised_pesel_names
    return (normalised_pesel_names,)


@app.cell
def _(alt, normalised_pesel_names, pl):
    names_to_plot = ["ELŻBIETA", "ANNA", "KATARZYNA"]
    filtered_df = normalised_pesel_names.filter(
        (pl.col("name").is_in(names_to_plot)) &
        (pl.col("name_type") == "given") &
        (pl.col("gender") == "F")
    )

    chart = (
        alt.Chart(filtered_df)
        .mark_line(point=True)
        .encode(
            x=alt.X("year:O", title="Year"),
            y=alt.Y("count:Q", title="Number of occurrences"),
            color=alt.Color("name:N", title="Name", scale=alt.Scale(scheme="tableau10")),
            tooltip=["year", "name", "count"]
        )
        .properties(
            title="Popularity of Female Given Names Over Time",
            width=800,
            height=500
        )
        .interactive()
    )
    chart
    return


@app.cell
def _(pl, raw_neutral_names):
    neutral_names_df = (
        pl.read_json(raw_neutral_names.get_dir() / 'data.json')
        .filter(pl.col("locale") == "pl")
        .with_columns(
            pl.col("name").str.split("/").alias("names")
        )
        .explode("names")
        .select(
            pl.col("names").str.to_uppercase().alias("name")
        )
        .filter(pl.col("name") != "")
    )
    neutral_names_df
    return


@app.cell
def _():
    from .dspd import Foo

    return


if __name__ == "__main__":
    app.run()
