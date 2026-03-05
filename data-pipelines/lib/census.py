import polars as pl
import re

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
        include_aggregates: bool = False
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


    def extract_question_single_sentiment(
        self,
        df: pl.DataFrame,
        question_key: str,
        sentiment_map: dict[str, int],
        include_answers: bool = True,
        include_aggregates: bool = False
    ) -> dict[str, int]:
        percentages = self.extract_question_single(df, question_key, include_answers, include_aggregates)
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

        return {age: CensusExtractor.percent(count, s, 3) for age, count in ages_hist.items()}

census_extractor = CensusExtractor()
