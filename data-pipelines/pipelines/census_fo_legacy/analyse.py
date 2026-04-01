from typing import Union, List, Dict
import re
import polars as pl
import pandas as pd
from pathlib import Path
import plotly.express as px
import plotly.io as pio
import plotly.graph_objects as go
import os
from datetime import datetime
import json
from argparse import ArgumentParser
import shutil
import yaml

year = datetime.now().year
projectDir = Path(__file__).parent
inputDir = projectDir / 'input'
outputDir = projectDir.parent.parent.parent / 'locale' / 'fo' / 'docs' / f'spurnakanning-{year}'

with open(projectDir.parent.parent.parent / 'locale' / 'fo' / 'config.suml', 'r', encoding='utf-8') as _f:
    _config = yaml.safe_load(_f)
questions: List[Dict] = _config['census']['editions'][2026]['questions']
openFigs = False

colours = ['#c71585']
colours_multi = ['#c71585', '#8b0f7a', '#15c79c', '#20a0d7']
fontFamily = 'Nunito, "Open Sans", sans-serif'
graphHead = '''
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Nunito:wght@500&display=swap" rel="stylesheet">
'''

def q(n: int) -> str:
    """Return the question text for question index n, with whitespace normalised."""
    text = questions[n]['question']
    return ' '.join(str(text).split())


# Sentiment map for transition questions (Q18–Q23).
# Each transition question's answer text maps to: 1=positive, 0=neutral, -1=negative.
# After cleaning <u>de</u> → de, all detransition options share the same base text.
transition_sentiment = {
    # Q18: social transition
    'eg fari ikki ígjøgnum tað': -1,
    'eg eri í gongd upp á allar mátar': 1,
    'summastaðni ja, summastaðni nei': 1,
    # Q19: legal name change (unique options)
    'eg ætli mær ikki ígjøgnum tað': -1,
    'eg eri í gongd við at savna inn skjøl ella bíði eftir einari avgerð frá viðkomandi stovni (Fólkakirkjuni/Umhvørvisstovuni/Navnanevndini)': 1,
    'eg havi longu fingið løgfrøðiliga navnabroyting': 1,
    # Q20: legal gender change (unique options)
    'eg ætli mær ikki': -1,
    'eg ætli mær at skifta til eitt binert kyn í framtíðini': 1,
    'eg ætli mær at skifta í framtíðini, men bert um ein nevtralur møguleiki verður tøkur í Føroyum': 1,
    'eg eri í gongd við at broyta til eitt annað binert kyn': 1,
    'eg eri í gongd við at broyta til ein nevtralan møguleika': 1,
    'eg havi longu broytt til eitt annað binert kyn': 1,
    'eg havi longu broytt til nevtralt kyn': 1,
    # Q21: non-medical physical (unique option)
    'ja': 1,
    # Q22: hormonal (unique options)
    'eg taki hormonir': 1,
    'eg brúki mikroskamtan (microdosing)': 1,
    # Q23: surgical (unique options)
    'eg havi framt nakrar av teimum viðgerðum, sum eg ætli': 1,
    'eg havi longu verið ígjøgnum allar tær viðgerðirnar, sum eg vil fremja': 1,
    # Shared across all transition questions
    'eg ætli mær í framtíðini': 1,
    'eg fari ígjøgnum/havi verið ígjøgnum eina detransitión': -1,
    'eg veit ikki enn': 0,
    'eg vil ikki svara': 0,
}


def calculate_percentages(df: pl.DataFrame, counts: Dict) -> Dict:
    n = len(df)
    return {
        **{k: round(100 * v / n, 1) for k, v in counts.items()},
        **{f"{k}__count": v for k, v in counts.items()}
    }


def extract_question(
        df: pl.DataFrame,
        question_number: int,
        include_answers: bool = True,
        include_aggregates: bool = False,
        remove_underscores: bool = True
    ) -> Dict:
    print('Extracting question', question_number)
    pattern = '^%s_%s(?!_writein)' % (
        question_number,
        ('' if include_answers else 'aggr_') if include_aggregates else '(?!aggr)'
    )
    cols = [c for c in df.columns if re.search(pattern, c)]

    prefix_len = len(str(question_number)) + 1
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
        question_number: int,
        include_answers: bool = True,
        include_aggregates: bool = False
    ) -> Dict:
    print('Extracting question', question_number)
    col = f'{question_number}_'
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
        question_number: int,
        sentiment_map: Dict[str, int],
        include_answers: bool = True,
        include_aggregates: bool = False
    ) -> Dict:
    percentages = extract_question_single(df, question_number, include_answers, include_aggregates)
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


def rename_index(data: Union[pd.DataFrame, pd.Series], new_index: List[str]) -> Union[pd.DataFrame, pd.Series]:
    if type(data) is pd.Series:
        data = data.copy()
        data.index = new_index
        return data

    return data.set_axis(labels=new_index, axis=0)


def generate_graph(
        data: Union[Dict, pd.DataFrame, pd.Series],
        group: str,
        name: str,
        title: str,
        show: bool = False
    ):
    print('Generating graph', group, name)

    if isinstance(data, dict):
        data = pd.Series(data)

    if isinstance(data, pd.DataFrame):
        data = data.loc[[idx for idx in data.index if not str(idx).endswith('__count')]]
    elif isinstance(data, pd.Series):
        data = data[[not str(k).endswith('__count') for k in data.index]].reindex()

    is_multi = type(data) is pd.DataFrame and len(data.columns) > 1

    if all([type(c) is str and c.startswith('samanlagt: ') for c in data.index]):
        data = rename_index(data, [c.replace('samanlagt: ', '') for c in data.index])

    fig = px.bar(
        data,
        color_discrete_sequence=colours_multi if is_multi else colours,
        barmode='group',
        template='plotly_white',
    )

    fig.update_layout(
        showlegend=is_multi,
        legend=dict(orientation='h', yanchor='bottom', y=1.02, xanchor='right', x=1, title=''),
        title=title,
        xaxis=None,
        yaxis=None,
        font=dict(family=fontFamily, size=14),
    )
    if name == 'age':
        fig.update_layout(
            xaxis=dict(tickvals=[13, 20, 30, 40, 50, 60, 70]),
        )
    for trace in fig.select_traces():
        trace.update(
            hovertemplate='%{x}<br>%{y:.2f}%' + ('<br>%{meta}' if is_multi else '') + '<extra></extra>',
            meta=trace.offsetgroup,
            hoverlabel_font=dict(family=fontFamily, size=12),
            visible='legendonly' if trace.name == 'Allir' else True,
        )

    file_path = outputDir / group / (name + '.html')
    pio.write_html(fig, file=file_path, auto_open=show or openFigs, include_plotlyjs='cdn')

    with open(file_path, 'r') as fr:
        content = fr.read().replace('</head>', graphHead + '</head>')
        with open(file_path, 'w') as fw:
            fw.write(content)


def percent(value: int, size: int, precision: int = 2) -> float:
    if size == 0:
        return 0.0
    return round(100 * value / size, precision)


def ensure_empty_dir(dir: Path) -> Path:
    if os.path.exists(dir):
        shutil.rmtree(dir)
    os.makedirs(dir, exist_ok=True)

    return dir


def build_ages_histogram(df: pl.DataFrame) -> Dict:
    ages = [a for a in df['age'].to_list() if a is not None and a > 0]
    if not ages:
        return {}
    ages_hist = {i: 0 for i in range(min(ages), max(ages) + 1)}
    for age in ages:
        ages_hist[int(age)] += 1
    s = len(ages)

    return {age: percent(count, s, 3) for age, count in ages_hist.items()}


def analyse(group: str, df: pl.DataFrame, full_df: pl.DataFrame, echo: bool = False, diffs: List[int] = None):
    ensure_empty_dir(outputDir / group)

    if len(df) == 0:
        return {}

    # Clean HTML underline tags from transition answer columns
    for q_num in [18, 19, 20, 21, 22, 23]:
        df = df.with_columns(
            pl.col(f'{q_num}_').str.replace_all('<u>', '').str.replace_all('</u>', '')
        )

    df_transition = df.filter(pl.col('17_') == 'ja')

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
        'pronouns': extract_question(df, 6),
        'pronounsAggr': extract_question(df, 6, include_answers=False, include_aggregates=True),
        'gramGender': extract_question(df, 7),
        'sibling': extract_question(df, 8),
        'parent': extract_question(df, 9),
        'grandparent': extract_question(df, 10),
        'obstacles': extract_question(df, 11),
        'reasons': extract_question(df, 12),
        'namesGender': extract_question_single(df, 13),
        'namesGenderAggr': extract_question(df, 13, include_answers=False, include_aggregates=True),
        'names': extract_question_single(df, 14),
        'namesAggr': extract_question(df, 14, include_answers=False, include_aggregates=True),
        'english': extract_question(df, 15, include_aggregates=True),  # TODO: filter df_english
        'labelsGender': extract_question(df, 16, include_aggregates=True, remove_underscores=False),
        'transitionAnswered': extract_question_single(df, 17),
        'transitionSocial': extract_question_single(df_transition, 18),
        'transitionSocialSentiment': extract_question_single_sentiment(df_transition, 18, transition_sentiment),
        'transitionName': extract_question_single(df_transition, 19),
        'transitionNameSentiment': extract_question_single_sentiment(df_transition, 19, transition_sentiment),
        'transitionMarker': extract_question_single(df_transition, 20),
        'transitionMarkerSentiment': extract_question_single_sentiment(df_transition, 20, transition_sentiment),
        'transitionPhysical': extract_question_single(df_transition, 21),
        'transitionPhysicalSentiment': extract_question_single_sentiment(df_transition, 21, transition_sentiment),
        'transitionHormonal': extract_question_single(df_transition, 22),
        'transitionHormonalSentiment': extract_question_single_sentiment(df_transition, 22, transition_sentiment),
        'transitionSurgical': extract_question_single(df_transition, 23),
        'transitionSurgicalSentiment': extract_question_single_sentiment(df_transition, 23, transition_sentiment),
    }

    stats_json = dict(stats)

    stats_json['diff'] = {}
    for prev_year in (diffs or []):
        prev_year_key = f'spurnakanning-{prev_year}'
        file_path = outputDir.parent / prev_year_key / group / 'stats.json'
        if not file_path.exists():
            continue
        with open(file_path, 'r') as f:
            prev_stats = json.load(f)
            stats_json['diff'][prev_year_key] = {}
            for k, v in stats_json.items():
                if type(v) != dict or k == 'diff' or k not in prev_stats:
                    continue
                stats_json['diff'][prev_year_key][k] = {}
                for kk, vv in v.items():
                    if kk not in prev_stats[k]:
                        continue
                    stats_json['diff'][prev_year_key][k][kk] = round(vv - prev_stats[k][kk], 1)

    stats_json = json.dumps(stats_json, indent=4)

    if echo:
        print('--- Group: %s ---' % group)
        print(stats_json)

    with open(outputDir / group / 'stats.json', 'w') as f:
        f.write(stats_json + '\n')

    return stats


if __name__ == '__main__':
    parser = ArgumentParser()
    parser.add_argument('-s', '--show', dest='show', default=False, nargs='?', const=True)
    parser.add_argument('-e', '--echo', dest='echo', default=False, nargs='?', const=True)
    args = parser.parse_args()

    if args.show:
        openFigs = True

    df = pl.read_csv(inputDir / 'export.csv')
    df = df.filter(pl.col('0_').is_in(['ikki-binerur persónur', 'veit ikki']))
    df = df.with_columns(
        (year - pl.col('3_')).alias('age')
    )
    df = df.with_columns(
        pl.when(pl.col('age') > 100).then(None).otherwise(pl.col('age')).alias('age')
    )

    diffs = []

    stats = {
        'general': analyse('general', df, df, args.echo, diffs),
        'location_fo': analyse('location_fo', df.filter(pl.col('4_') == 'í Føroyum'), df, args.echo, diffs),
        'location_dk': analyse('location_dk', df.filter(pl.col('4_') == 'í Danmark'), df, args.echo, diffs),
        'location_abroad': analyse('location_abroad', df.filter(pl.col('4_') == 'uttanlands, men ikki í Danmark'), df, args.echo, diffs),
        'agab_f': analyse('agab_f', df.filter(pl.col('1_') == 'kvinna'), df, args.echo, diffs),
        'agab_m': analyse('agab_m', df.filter(pl.col('1_') == 'maður'), df, args.echo, diffs),
        'younger': analyse('younger', df.filter(pl.col('age') < 25), df, args.echo, diffs),
        'older': analyse('older', df.filter(pl.col('age') >= 25), df, args.echo, diffs),
        'name_f': analyse('name_f', df.filter(pl.col('13_') == 'kvinna'), df, args.echo, diffs),
        'name_m': analyse('name_m', df.filter(pl.col('13_') == 'maður'), df, args.echo, diffs),
        'name_n': analyse('name_n', df.filter(pl.col('13_') == 'kynsnevtralt'), df, args.echo, diffs),
        'native': analyse('native', df.filter(pl.col('5_') == 'ja'), df, args.echo, diffs),
        'non_native': analyse('non_native', df.filter(pl.col('5_') == 'nei'), df, args.echo, diffs),
    }

    comparisons = {
        'by_location': {
            'general': 'Allir',
            'location_fo': 'Føroyar',
            'location_dk': 'Danmark',
            'location_abroad': 'Uttanlands',
        },
        'by_agab': {
            'general': 'Allir',
            'agab_f': 'AFAB',
            'agab_m': 'AMAB',
        },
        'by_age': {
            'general': 'Allir',
            'younger': 'Yngri bólkur',
            'older': 'Eldri bólkur',
        },
        'by_name': {
            'name_f': 'Kvinnunavn',
            'name_m': 'Mannsnavn',
            'name_n': 'Kynsnevtralt navn',
        },
        'by_native': {
            'general': 'Allir',
            'native': 'Føroyskt móðurmál',
            'non_native': 'Ikki føroyskt móðurmál',
        },
    }

    graphs = {
        'age': 'Aldur',
        'pronouns': q(6),
        'pronounsAggr': q(6) + ' (samanlagt)',
        'gramGender': q(7),
        'sibling': q(8),
        'parent': q(9),
        'grandparent': q(10),
        'obstacles': q(11),
        'reasons': q(12),
        'namesGender': q(13),
        'namesGenderAggr': q(13) + ' (samanlagt)',
        'names': q(14),
        'namesAggr': q(14) + ' (samanlagt)',
        'english': q(15),
        'labelsGender': q(16),
        'transitionAnswered': q(17),
        'transitionSocial': q(18),
        'transitionName': q(19),
        'transitionMarker': q(20),
        'transitionPhysical': q(21),
        'transitionHormonal': q(22),
        'transitionSurgical': q(23),
    }

    for group, group_stats in stats.items():
        if not group_stats:
            continue
        for graph, graph_label in graphs.items():
            generate_graph(group_stats[graph], group, graph, graph_label)

    for comparison_key, comparison_groups in comparisons.items():
        ensure_empty_dir(outputDir / comparison_key)
        for graph, graph_label in graphs.items():
            if comparison_key == 'by_name' and graph != 'namesGender':
                continue

            data = pd.DataFrame({
                groupLabel: stats[group][graph]
                for group, groupLabel
                in comparison_groups.items()
                if stats[group]
            })
            generate_graph(data, comparison_key, graph, graph_label)

    by_year = {}
    for prev_year in [*diffs, year]:
        file_path = outputDir.parent / f'spurnakanning-{prev_year}' / 'general' / 'stats.json'
        if not file_path.exists():
            continue
        with open(file_path, 'r') as f:
            by_year[prev_year] = json.load(f)

    ensure_empty_dir(outputDir / 'by_year')
    for graph, graph_label in graphs.items():
        data = pd.DataFrame({
            column_year: year_data[graph]
            for column_year, year_data
            in by_year.items()
            if graph in year_data
        })
        generate_graph(data, 'by_year', graph, graph_label)

    write_ins_dir = outputDir / 'write_ins'
    write_ins_dir.mkdir(parents=True, exist_ok=True)
    for column in df.columns:
        if not column.endswith('__writein') and column != '24_':
            continue

        print(f'Extracting write-ins for question {column}')

        writeins = (
            df.select(pl.col(column))
            .drop_nulls()
            .group_by(column)
            .agg(pl.len().alias('count'))
            .rename({column: 'write-in'})
            .select(['count', 'write-in'])
            .sort('count', descending=True)
        )
        writeins.write_csv(write_ins_dir / f'{column}.tsv', separator='\t')
