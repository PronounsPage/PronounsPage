import polars as pl
import re
import yaml
from pathlib import Path


class CensusConfig:
    def __init__(self, locale: str, edition: int, root_dir: Path):
        self.locale = locale
        self.edition = edition

        with open(root_dir / "locale" / locale / "config.suml", 'r', encoding='utf-8') as _f:
            self._config = yaml.safe_load(_f)

        self.edition_config = self._config['census']['editions'][self.edition]  # TODO private?
        self.questions: dict[str, dict] = self.edition_config['questions']
        self.relevant_genders = self.edition_config['relevant']

        # TODO DIFFS_YEARS: list[int] = []

        self.groups = self._prepare_groups(self.questions)

    def _prepare_groups(self, questions):
        groups = {
            'general': True,
        }

        for question_key, question_config in questions.items():
            if (
                'report' not in question_config
                or not isinstance(question_config['report'], dict)
                or 'groups' not in question_config['report']
            ):
                continue

            groups_config = question_config['report']['groups']

            if 'split' in groups_config:
                for group_name, filter_value in groups_config['split'].items():
                    groups[group_name] = pl.col(question_key + '_') == filter_value
            elif 'splitAgeCutoff' in groups_config:
                groups['younger'] = pl.col('age') < groups_config['splitAgeCutoff']
                groups['older'] = pl.col('age') >= groups_config['splitAgeCutoff']

        return groups


class CensusExtractor:
    def extract_question(
        self,
        df: pl.DataFrame,
        question_key: str,
        include_answers: bool = True,
        include_aggregates: bool = False,
        remove_underscores: bool = True
    ) -> dict:
        pattern = '^%s_%s(?!_writein)' % (
            question_key,
            ('' if include_answers else 'aggr_') if include_aggregates else '(?!aggr)'
        )
        cols = [c for c in df.columns if re.search(pattern, c)]

        prefix_len = len(question_key) + 1
        def rename_col(c: str) -> str:
            return (
                c[prefix_len:]
                .replace('aggr_', 'samanlagt: ')  # TODO localise
                .replace('_', ' ' if remove_underscores else '_')
                .replace('samanlagt: trans ', 'samanlagt: trans*')   # TODO localise
            )

        counts = {rename_col(c): df[c].cast(pl.Int64, strict=False).fill_null(0).sum() for c in cols}
        return self.calculate_percentages(df, counts)


    def extract_question_single(
        self,
        df: pl.DataFrame,
        question_key: str,
        include_answers: bool = True,
        include_aggregates: bool = False,
        remove_underscores: bool = True
    ) -> dict:
        col = f'{question_key}_'
        counts_df = (
            df.select(pl.col(col))
            .drop_nulls()
            .group_by(col)
            .agg(pl.len().alias('count'))
        )
        counts = {row[col]: row['count'] for row in counts_df.to_dicts()}
        return self.calculate_percentages(df, counts)


    def extract_sentiment(
        self,
        df: pl.DataFrame,
        percentages: dict,
        sentiment_map: dict[str, int],
    ) -> dict[str, int]:
        sentiment_totals = {1: 0.0, 0: 0.0, -1: 0.0}
        for k, v in percentages.items():
            if k.endswith('__count'):
                continue
            sentiment = sentiment_map.get(k)
            if sentiment is not None:
                sentiment_totals[sentiment] += v

        return {
            'positive': round(sentiment_totals[1], 1),
            'neutral': round(sentiment_totals[0], 1),
            'negative': round(sentiment_totals[-1], 1),
            'non-positive': round(sentiment_totals[0] + sentiment_totals[-1], 1),
        }

    def calculate_percentages(self, df: pl.DataFrame, counts: dict) -> dict:
        return {
            **{k: round(100 * v / len(df), 1) for k, v in counts.items()},
            **{f"{k}__count": v for k, v in counts.items()}
        }

    def percent(self, value: int, size: int, precision: int = 2) -> float:
        if size == 0:
            return 0.0
        return round(100 * value / size, precision)

    def build_ages_histogram(self, df: pl.DataFrame) -> dict:
        ages = [a for a in df['age'].to_list() if a is not None and a > 0]
        if not ages:
            return {}
        ages_hist = {i: 0 for i in range(min(ages), max(ages) + 1)}
        for age in ages:
            ages_hist[int(age)] += 1
        s = len(ages)

        return {age: self.percent(count, s, 3) for age, count in ages_hist.items()}

census_extractor = CensusExtractor()


class CensusGraphBuilder:
    colours = ['#c71585']
    colours_multi = ['#c71585', '#8b0f7a', '#15c79c', '#20a0d7']

    font_family = 'Nunito, "Open Sans", sans-serif'

    graph_head = '''
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@500&display=swap" rel="stylesheet">
    '''
