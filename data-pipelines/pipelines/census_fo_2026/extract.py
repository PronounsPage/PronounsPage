# /// script
# dependencies = [
#     "duckdb==1.4.4",
#     "marimo",
#     "pandas==3.0.3",
#     "plotly[express]==6.6.0",
#     "polars==1.38.1",
#     "pydantic-ai==1.64.0",
#     "pyyaml==6.0.3",
#     "requests==2.32.5",
# ]
# requires-python = ">=3.12"
# ///

import marimo

__generated_with = "0.23.9"
app = marimo.App(width="columns")


@app.cell(column=0)
def _():
    import marimo as mo
    import polars as pl
    import plotly.express as plx
    import re
    import json
    import pandas as pd

    import dsdp as ds
    from census import CensusConfig, census_extractor, CensusGraphBuilder

    return (
        CensusConfig,
        CensusGraphBuilder,
        census_extractor,
        ds,
        json,
        mo,
        pd,
        pl,
    )


@app.cell
def _(CensusConfig, ds):
    pipeline = ds.Pipeline(__file__)

    config = CensusConfig(
        'fo',
        2026,
        pipeline.project_path.parent,
    )

    raw_answers = ds.Dataset(pipeline, "raw", "answers")
    extracted_stats = ds.Dataset(pipeline, "extracted", f"{config.locale}-{config.edition}")
    return config, extracted_stats, pipeline, raw_answers


@app.cell
def _(census_extractor, config, pl):
    def analyse(group: str, df: pl.DataFrame, full_df: pl.DataFrame):
        if not len(df):
            return {}

        # Derive the transition filter value from whichever sub-question is conditional on transitionAnswered
        transition_value = next(
            (q['conditionalValue'] for q in config.questions.values()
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
            'age': census_extractor.build_binned_ages_histogram(df),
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

        for key, q in config.questions.items():
            report = q.get('report')
            if not report:
                continue
            if isinstance(report, bool):
                report = {}

            if key == "birthYear": # Data is probably too personal for only 19 responses
                continue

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

            if sentiment_map := report.get('sentiment', None):
                sentiment_map = { k.replace('-', ' '): v for k, v in sentiment_map.items() }
                stats[f'{key}Sentiment'] = census_extractor.extract_sentiment(
                    target_df,
                    stats[key],
                    sentiment_map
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
def _(config, mo, pl, raw_answers):
    _raw_answers_path = raw_answers.get_dir() / f"census-{config.locale}-{config.edition}.csv"
    if not _raw_answers_path.exists():
        raise FileNotFoundError(f"Please download the latest export csv file and place it in {_raw_answers_path}")

    answers_df = (
        pl.read_csv(_raw_answers_path)
        .filter(pl.col('genderIdentity_').is_in(config.relevant_genders))
        .with_columns(
            (pl.lit(config.edition) - pl.col('birthYear_')).alias('age')
        )
        .with_columns(
            pl.when(pl.col('age') > 100).then(None).otherwise(pl.col('age')).alias('age')
        )
    )

    # Clean HTML underline tags from transition answer columns
    for q_key in ['transitionSocial', 'transitionName', 'transitionMarker', 'transitionPhysical', 'transitionHormonal', 'transitionSurgical']:
        answers_df = answers_df.with_columns(
            pl.col(f'{q_key}_').str.replace_all('\{#underline\}', '').str.replace_all('\{/underline\}', '')
        )


    mo.vstack([
        mo.md("# Answers"),
        answers_df
    ])
    return (answers_df,)


@app.cell
def _(analyse, answers_df, config, mo):
    stats = {
        group: analyse(group, answers_df.filter(group_filter), answers_df)
        for group, group_filter in mo.status.progress_bar(config.groups.items())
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


@app.cell
def _(extracted_stats, json, mo, stats):
    for group, group_stats in mo.status.progress_bar(stats.items()):
        with open(extracted_stats.get_dir() / f"{group}.json", "w+") as f:
            f.write(json.dumps(group_stats, indent=4))

    mo.md(f"Saved stats to {extracted_stats.get_dir()}")
    return


@app.cell
def _(CensusGraphBuilder, config, pipeline, stats):
    graphBuilder = CensusGraphBuilder(
        'fo',
        2026,
        pipeline.project_path.parent,
    )

    for _group, _group_stats in stats.items():
        if not _group_stats:
            continue
        for graph, graph_label in config.questions.items():
            if graph == "genderIdentity" or graph == "comments" or graph == "birthYear":
                continue
            graphBuilder.generate_graph(_group_stats[graph], _group, graph, graph_label['question'])
        graphBuilder.generate_graph(_group_stats['age'], _group, 'age', 'Aldur', binned=True)
    return (graphBuilder,)


@app.cell
def _(config, graphBuilder, pd, stats):
    # 1. Declarative Registry
    # Define the output folder (key), the group mappings, and the scope of questions.
    comparison_registry = {
        'by_location': {
            'groups': {'general': 'Allir', 'location_fo': 'Føroyar', 'location_dk': 'Danmark', 'location_abroad': 'Uttanlands'},
            'scope': 'all'  # Compare across all configured questions
        },
        'by_agab': {
            'groups': {'general': 'Allir', 'agab_f': 'AFAB', 'agab_m': 'AMAB'},
            'scope': 'all'
        },
        'by_age': {
            'groups': {'general': 'Allir', 'younger': 'Yngri bólkur', 'older': 'Eldri bólkur'},
            'scope': 'all'
        },
        'by_native': {
            'groups': {'general': 'Allir', 'native': 'Føroyskt móðurmál', 'non_native': 'Ikki føroyskt móðurmál'},
            'scope': 'all'
        },
        'by_name': {
            'groups': {'name_f': 'Kvinnunavn', 'name_m': 'Mannsnavn', 'name_n': 'Kynsnevtralt navn'},
            'scope': ['namesGender']  # Whitelist specific questions only
        },
    }

    for comp_key, comp_config in comparison_registry.items():
        group_mapping = comp_config['groups']
        scope = comp_config['scope']

        # Resolve the list of questions based on the defined scope
        questions_to_process = (
            list(config.questions.keys()) + ['age'] 
            if scope == 'all' 
            else scope
        )

        for question_key in questions_to_process:
            if (question_key == 'age'):
                q_label = "Aldur"
            else:
                q_label = config.questions.get(question_key, {}).get('question', question_key)

            # Assemble the column data for the DataFrame
            plot_data = {}
            for group_id, group_label in group_mapping.items():
                group_data = stats.get(group_id, {}).get(question_key)
                if group_data:
                    plot_data[group_label] = group_data

            # Skip generation if no data exists for this question across the groups
            if not plot_data:
                continue

            df = pd.DataFrame(plot_data)
            graphBuilder.generate_graph(df, comp_key, question_key, q_label, binned=question_key == 'age')
    return


@app.cell
def _(answers_df, extracted_stats, pl):
    write_ins_dir = extracted_stats.get_dir() / 'write_ins'
    write_ins_dir.mkdir(parents=True, exist_ok=True)

    # Replicating the legacy logic: grabbing anything ending in __writein plus column 24_ (assuming that's the open comment)
    write_in_cols = [col for col in answers_df.columns if col.endswith('__writein') or col == '24_']

    for column in write_in_cols:
        writeins = (
            answers_df.select(pl.col(column))
            .drop_nulls()
            .group_by(column)
            .agg(pl.len().alias('count'))
            .rename({column: 'write-in'})
            .select(['count', 'write-in'])
            .sort('count', descending=True)
        )
        writeins.write_csv(write_ins_dir / f'{column}.tsv', separator='\t')
    return


if __name__ == "__main__":
    app.run()
