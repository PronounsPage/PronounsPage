# /// script
# dependencies = [
#     "duckdb==1.4.4",
#     "marimo",
#     "plotly[express]==6.6.0",
#     "polars==1.38.1",
#     "pydantic-ai==1.64.0",
#     "pyyaml==6.0.3",
#     "requests==2.32.5",
# ]
# requires-python = ">=3.12"
# ///

import marimo

__generated_with = "0.20.3"
app = marimo.App(width="columns")


@app.cell(column=0)
def _():
    import marimo as mo
    import polars as pl
    import dsdp as ds
    import plotly.express as plx
    import yaml
    import re

    return ds, mo, pl, re, yaml


@app.cell
def _(ds):
    LOCALE = 'fo'
    DIFFS_YEARS: list[int] = []
    pipeline = ds.Pipeline(__file__)
    raw_answers = ds.Dataset(pipeline, "raw", "answers")
    extracted_stats = ds.Dataset(pipeline, "extracted", "stats")
    return LOCALE, pipeline, raw_answers


@app.cell
def _(LOCALE, pipeline, yaml):
    with open(pipeline.project_path.parent / "locale" / LOCALE / "config.suml", 'r', encoding='utf-8') as _f:
        _config = yaml.safe_load(_f)

    questions: list[dict] = _config['census']['questions']
    edition: str = _config['census']['edition']
    relevant_genders = _config['census']['relevant']

    [q['question'] for q in questions.values()]
    return edition, relevant_genders


@app.cell
def _():
    # TODO graphs only

    colours = ['#c71585']
    colours_multi = ['#c71585', '#8b0f7a', '#15c79c', '#20a0d7']

    font_family = 'Nunito, "Open Sans", sans-serif'

    graph_head = '''
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@500&display=swap" rel="stylesheet">
    '''
    return


@app.cell
def _():
    transition_sentiment = {
        'eg fari ikki ígjøgnum tað': -1,
        'eg eri í gongd upp á allar mátar': 1,
        'summastaðni ja, summastaðni nei': 1,
        'eg ætli mær ikki ígjøgnum tað': -1,
        'eg eri í gongd við at savna inn skjøl ella bíði eftir einari avgerð frá viðkomandi stovni (Fólkakirkjuni/Umhvørvisstovuni/Navnanevndini)': 1,
        'eg havi longu fingið løgfrøðiliga navnabroyting': 1,
        'eg ætli mær ikki': -1,
        'eg ætli mær at skifta til eitt binert kyn í framtíðini': 1,
        'eg ætli mær at skifta í framtíðini, men bert um ein nevtralur møguleiki verður tøkur í Føroyum': 1,
        'eg eri í gongd við at broyta til eitt annað binert kyn': 1,
        'eg eri í gongd við at broyta til ein nevtralan møguleika': 1,
        'eg havi longu broytt til eitt annað binert kyn': 1,
        'eg havi longu broytt til nevtralt kyn': 1,
        'ja': 1,
        'eg taki hormonir': 1,
        'eg brúki mikroskamtan (microdosing)': 1,
        'eg havi framt nakrar av teimum viðgerðum, sum eg ætli': 1,
        'eg havi longu verið ígjøgnum allar tær viðgerðirnar, sum eg vil fremja': 1,
        'eg ætli mær í framtíðini': 1,
        'eg fari ígjøgnum/havi verið ígjøgnum eina detransitión': -1,
        'eg veit ikki enn': 0,
        'eg vil ikki svara': 0,
    }
    return (transition_sentiment,)


@app.cell
def _(pl):
    GROUPS = {
        'general': True,
        'location_fo': pl.col('location_') == 'í Føroyum',
        'location_dk': pl.col('location_') == 'í Danmark',
        'location_abroad': pl.col('location_') == 'uttanlands, men ikki í Danmark',
        'agab_f': pl.col('agab_') == 'kvinna',
        'agab_m': pl.col('agab_') == 'maður',
        'younger': pl.col('age') < 25,
        'older': pl.col('age') >= 25,
        'name_f': pl.col('namesGender_') == 'kvinna',
        'name_m': pl.col('namesGender_') == 'maður',
        'name_n': pl.col('namesGender_') == 'kynsnevtralt',
        'native': pl.col('nativeSpeaker_') == 'ja',
        'non_native': pl.col('nativeSpeaker_') == 'nei',
    }
    return (GROUPS,)


@app.cell
def _(
    build_ages_histogram,
    extract_question,
    extract_question_single,
    extract_question_single_sentiment,
    percent,
    pl,
    transition_sentiment,
):
    def analyse(group: str, df: pl.DataFrame, full_df: pl.DataFrame):
        if not len(df):
            return {}

        df_transition = df.filter(pl.col('transitionAnswered_') == 'ja')

        n = len(df)
        stats = {
            'size': n,
            'size_subset_percent': percent(n, len(full_df)),
            'size_transition': len(df_transition),
            'size_transition_subset_percent': percent(len(df_transition), n),
            'age': build_ages_histogram(df),
            'ageStats': {
                'avg': round(df['age'].mean(), 1),
                'median': round(df['age'].median(), 1),
                'std': round(df['age'].std(), 1),
                'adults': percent(df.filter(pl.col('age') >= 18).height, n),
                'adults_count': df.filter(pl.col('age') >= 18).height,
                'under_30': percent(df.filter(pl.col('age') < 30).height, n),
                'under_30_count': df.filter(pl.col('age') < 30).height,
                'over_30': percent(df.filter(pl.col('age') >= 30).height, n),
                'over_30_count': df.filter(pl.col('age') >= 30).height,
                'under_25': percent(df.filter(pl.col('age') < 25).height, n),
                'under_25_count': df.filter(pl.col('age') < 25).height,
                'over_25': percent(df.filter(pl.col('age') >= 25).height, n),
                'over_25_count': df.filter(pl.col('age') >= 25).height,
            },
            'pronouns': extract_question(df, 'pronouns'),
            'pronounsAggr': extract_question(df, 'pronouns', include_answers=False, include_aggregates=True),
            'gramGender': extract_question(df, 'gramGender'),
            'sibling': extract_question(df, 'sibling'),
            'parent': extract_question(df, 'parent'),
            'grandparent': extract_question(df, 'grandparent'),
            'obstacles': extract_question(df, 'obstacles'),
            'reasons': extract_question(df, 'reasons'),
            'namesGender': extract_question_single(df, 'namesGender'),
            'namesGenderAggr': extract_question(df, 'namesGender', include_answers=False, include_aggregates=True),
            'names': extract_question_single(df, 'names'),
            'namesAggr': extract_question(df, 'names', include_answers=False, include_aggregates=True),
            'english': extract_question(df, 'english', include_aggregates=True),  # TODO: filter df_english
            'labelsGender': extract_question(df, 'labelsGender', include_aggregates=True, remove_underscores=False),
            'transitionAnswered': extract_question_single(df, 'transitionAnswered'),
            'transitionSocial': extract_question_single(df_transition, 'transitionSocial'),
            'transitionSocialSentiment': extract_question_single_sentiment(df_transition, 'transitionSocial', transition_sentiment),
            'transitionName': extract_question_single(df_transition, 'transitionName'),
            'transitionNameSentiment': extract_question_single_sentiment(df_transition, 'transitionName', transition_sentiment),
            'transitionMarker': extract_question_single(df_transition, 'transitionMarker'),
            'transitionMarkerSentiment': extract_question_single_sentiment(df_transition, 'transitionMarker', transition_sentiment),
            'transitionPhysical': extract_question_single(df_transition, 'transitionPhysical'),
            'transitionPhysicalSentiment': extract_question_single_sentiment(df_transition, 'transitionPhysical', transition_sentiment),
            'transitionHormonal': extract_question_single(df_transition, 'transitionHormonal'),
            'transitionHormonalSentiment': extract_question_single_sentiment(df_transition, 'transitionHormonal', transition_sentiment),
            'transitionSurgical': extract_question_single(df_transition, 'transitionSurgical'),
            'transitionSurgicalSentiment': extract_question_single_sentiment(df_transition, 'transitionSurgical', transition_sentiment),
        }

        stats_json = dict(stats)

        # TODO
        # stats_json['diff'] = {}
        # for prev_year in (DIFFS_YEARS or []):
        #     prev_year_key = f'spurnakanning-{prev_year}'
        #     file_path = outputDir.parent / prev_year_key / group / 'stats.json'
        #     if not file_path.exists():
        #         continue
        #     with open(file_path, 'r') as f:
        #         prev_stats = json.load(f)
        #         stats_json['diff'][prev_year_key] = {}
        #         for k, v in stats_json.items():
        #             if type(v) != dict or k == 'diff' or k not in prev_stats:
        #                 continue
        #             stats_json['diff'][prev_year_key][k] = {}
        #             for kk, vv in v.items():
        #                 if kk not in prev_stats[k]:
        #                     continue
        #                 stats_json['diff'][prev_year_key][k][kk] = round(vv - prev_stats[k][kk], 1)

        return stats


    return (analyse,)


@app.cell
def _(pl, re):
    def calculate_percentages(df: pl.DataFrame, counts: dict) -> dict:
        n = len(df)
        return {
            **{k: round(100 * v / n, 1) for k, v in counts.items()},
            **{f"{k}__count": v for k, v in counts.items()}
        }


    def extract_question(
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
                .replace('aggr_', 'samanlagt: ')
                .replace('_', ' ' if remove_underscores else '_')
                .replace('samanlagt: trans ', 'samanlagt: trans*')
            )

        counts = {rename_col(c): df[c].cast(pl.Int64, strict=False).fill_null(0).sum() for c in cols}
        return calculate_percentages(df, counts)


    def extract_question_single(
            df: pl.DataFrame,
            question_key: str,
            include_answers: bool = True,
            include_aggregates: bool = False
        ) -> dict:
        print('Extracting question', question_key)
        col = f'{question_key}_'
        counts_df = (
            df.select(pl.col(col))
            .drop_nulls()
            .group_by(col)
            .agg(pl.len().alias('count'))
        )
        counts = {row[col]: row['count'] for row in counts_df.to_dicts()}
        return calculate_percentages(df, counts)


    def extract_question_single_sentiment(
            df: pl.DataFrame,
            question_key: str,
            sentiment_map: dict[str, int],
            include_answers: bool = True,
            include_aggregates: bool = False
        ) -> dict[str, int]:
        percentages = extract_question_single(df, question_key, include_answers, include_aggregates)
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

    def percent(value: int, size: int, precision: int = 2) -> float:
        if size == 0:
            return 0.0
        return round(100 * value / size, precision)

    return (
        extract_question,
        extract_question_single,
        extract_question_single_sentiment,
        percent,
    )


@app.cell
def _(percent, pl):
    def build_ages_histogram(df: pl.DataFrame) -> dict:
        ages = [a for a in df['age'].to_list() if a is not None and a > 0]
        if not ages:
            return {}
        ages_hist = {i: 0 for i in range(min(ages), max(ages) + 1)}
        for age in ages:
            ages_hist[int(age)] += 1
        s = len(ages)

        return {age: percent(count, s, 3) for age, count in ages_hist.items()}

    return (build_ages_histogram,)


@app.cell(column=1)
def _(edition: str, mo, pl, raw_answers, relevant_genders):
    _raw_answers_path = raw_answers.get_dir() / "export.csv"
    if not _raw_answers_path.exists():
        raise FileNotFoundError(f"Please download the latest export.csv file and place it in {_raw_answers_path}")

    answers_df = (
        pl.read_csv(_raw_answers_path)
        .filter(pl.col('genderIdentity_').is_in(relevant_genders))
        .with_columns(
            (pl.lit(int(edition)) - pl.col('birthYear_')).alias('age')
        )
        .with_columns(
            pl.when(pl.col('age') > 100).then(None).otherwise(pl.col('age')).alias('age')
        )
    )

    # Clean HTML underline tags from transition answer columns
    for q_key in ['transitionSocial', 'transitionName', 'transitionMarker', 'transitionPhysical', 'transitionHormonal', 'transitionSurgical']:
        answers_df = answers_df.with_columns(
            pl.col(f'{q_key}_').str.replace_all('<u>', '').str.replace_all('</u>', '')
        )


    mo.vstack([
        mo.md("# Answers"),
        answers_df
    ])
    return (answers_df,)


@app.cell
def _(GROUPS, analyse, answers_df):
    stats = {
        group: analyse(group, answers_df.filter(group_filter), answers_df)
        for group, group_filter in GROUPS.items()
    }

    stats
    return


@app.cell
def _():
    return


if __name__ == "__main__":
    app.run()
