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

__generated_with = "0.20.4"
app = marimo.App(width="columns")


@app.cell(column=0)
def _():
    import marimo as mo
    import polars as pl
    import dsdp as ds
    import plotly.express as plx
    import yaml
    import re
    from census import census_extractor

    return census_extractor, ds, mo, pl, yaml


@app.cell
def _(ds):
    LOCALE = 'fo'
    EDITION = 2026
    DIFFS_YEARS: list[int] = []

    pipeline = ds.Pipeline(__file__)
    raw_answers = ds.Dataset(pipeline, "raw", "answers")
    extracted_stats = ds.Dataset(pipeline, "extracted", "stats")
    return EDITION, LOCALE, pipeline, raw_answers


@app.cell
def _(EDITION, LOCALE, pipeline, yaml):
    with open(pipeline.project_path.parent / "locale" / LOCALE / "config.suml", 'r', encoding='utf-8') as _f:
        _config = yaml.safe_load(_f)

    edition = _config['census']['editions'][EDITION]
    questions: dict[str, dict] = edition['questions']
    relevant_genders = edition['relevant']

    # {k: q['question'] for k, q in questions.items()}
    return questions, relevant_genders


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
def _(census_extractor, pl, questions: dict[str, dict], transition_sentiment):
    def analyse(group: str, df: pl.DataFrame, full_df: pl.DataFrame):
        if not len(df):
            return {}

        # Derive the transition filter value from whichever sub-question is conditional on transitionAnswered
        transition_value = next(
            (q['conditionalValue'] for q in questions.values()
             if q.get('conditionalOn') == 'transitionAnswered'
             and isinstance(q.get('conditionalValue'), str)),
            None,
        )
        df_transition = df.filter(pl.col('transitionAnswered_') == transition_value) if transition_value else df.head(0)

        n = len(df)
        stats = {
            'size': n,
            'size_subset_percent': census_extractor.percent(n, len(full_df)),
            'size_transition': len(df_transition),
            'size_transition_subset_percent': census_extractor.percent(len(df_transition), n),
            'age': census_extractor.build_ages_histogram(df),
            'ageStats': {
                'avg': round(df['age'].mean(), 1),
                'median': round(df['age'].median(), 1),
                'std': round(df['age'].std(), 1),
                'adults': census_extractor.percent(df.filter(pl.col('age') >= 18).height, n),
                'adults_count': df.filter(pl.col('age') >= 18).height,
                'under_30': census_extractor.percent(df.filter(pl.col('age') < 30).height, n),
                'under_30_count': df.filter(pl.col('age') < 30).height,
                'over_30': census_extractor.percent(df.filter(pl.col('age') >= 30).height, n),
                'over_30_count': df.filter(pl.col('age') >= 30).height,
                'under_25': census_extractor.percent(df.filter(pl.col('age') < 25).height, n),
                'under_25_count': df.filter(pl.col('age') < 25).height,
                'over_25': census_extractor.percent(df.filter(pl.col('age') >= 25).height, n),
                'over_25_count': df.filter(pl.col('age') >= 25).height,
            },
        }

        # TODO clean up (bool vs dict; calculate_sentiment; include_aggregates + also_aggregates -> aggregates: false | included | separate)
        # TODO config types
        for key, q in questions.items():
            report = q.get('report')
            if not report:
                continue
            if isinstance(report, bool):
                report = {}

            target_df = df_transition if report.get('transition_only') else df
            aggregates = report.get('aggregates', False)

            if q['type'] == 'checkbox':
                stats[key] = census_extractor.extract_question(
                    target_df,
                    key,
                    include_aggregates=(aggregates == 'included'),
                    remove_underscores=report.get('remove_underscores', True),
                )
            else:
                stats[key] = census_extractor.extract_question_single(
                    target_df,
                    key,
                    include_aggregates=(aggregates == 'included'),
                )

            if aggregates == 'separate':
                stats[f'{key}Aggr'] = census_extractor.extract_question(
                    target_df,
                    key,
                    include_answers=False,
                    include_aggregates=True,
                )

            if report.get('sentiment', False):
                stats[f'{key}Sentiment'] = census_extractor.extract_sentiment(
                    target_df,
                    stats[key],
                    transition_sentiment
                )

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


@app.cell(column=1)
def _(EDITION, mo, pl, raw_answers, relevant_genders):
    _raw_answers_path = raw_answers.get_dir() / "export.csv"
    if not _raw_answers_path.exists():
        raise FileNotFoundError(f"Please download the latest export.csv file and place it in {_raw_answers_path}")

    answers_df = (
        pl.read_csv(_raw_answers_path)
        .filter(pl.col('genderIdentity_').is_in(relevant_genders))
        .with_columns(
            (pl.lit(EDITION) - pl.col('birthYear_')).alias('age')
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
def _(GROUPS, analyse, answers_df, mo):
    stats = {
        group: analyse(group, answers_df.filter(group_filter), answers_df)
        for group, group_filter in mo.status.progress_bar(GROUPS.items())
    }

    # stats

    # analyse('general', answers_df, answers_df)
    return (stats,)


@app.cell
def _(mo, stats):
    group_dropdown = mo.ui.dropdown(
        label="Display raw stats for group: ",
        options=stats.keys(),
        value="general",
    )

    group_dropdown
    return (group_dropdown,)


@app.cell
def _(group_dropdown, stats):
    stats[group_dropdown.value]
    return


if __name__ == "__main__":
    app.run()
