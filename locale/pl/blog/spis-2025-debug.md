---
current: 'spis-2025/general/stats.json'

censusGroups:
  location_poland: 'Osoby mieszkające w Polsce'
  location_abroad: 'Osoby mieszkające za granicą'
  agab_f: 'Osoby o płci przypisanej przy urodzeniu żeńskiej'
  agab_m: 'Osoby o płci przypisanej przy urodzeniu męskiej'
  younger: 'Grupa młodsza'
  older: 'Grupa starsza'
---

# Debug

:imprint{published='2025-06-29' :authors='["@andrea", "@szymon", "@tymk"]'}

::census-details{:groups='censusGroups'}
  ::transition-table
  ---
  filename: 'spis-2025/%group%/stats.json'

  headColumns:
    tranzycja społeczna: []
    tranzycja prawna:
      - 'zmiana imienia'
      - 'zmiana znacznika płci'
    tranzycja medyczna:
     - 'niewymagająca pomocy lekarskiej'
     - 'terapia hormonalna'
     - 'interwencje chirurgiczne'

  columns:
   - 'transitionSocial'
   - 'transitionName'
   - 'transitionMarker'
   - 'transitionPhysical'
   - 'transitionHormonal'
   - 'transitionSurgical'
  rows:
    'jeszcze nie wiem':
      accent: 'warning'
    'nie chcę odpowiadać':
       accent: 'warning'
    'nie zamierzam':
       accent: 'danger'
    'przechodzę / przeszł_m detranzycję':
      accent: 'danger'

  footColumns:
   - 'transitionSocialSentiment'
   - 'transitionNameSentiment'
   - 'transitionMarkerSentiment'
   - 'transitionPhysicalSentiment'
   - 'transitionHormonalSentiment'
   - 'transitionSurgicalSentiment'
  footRows:
    positive:
      label: 'Ogólnie pozytywne'
      accent: 'success'
      emphasise: true
     neutral:
      label: 'Ogólnie neutralne'
      accent: 'warning'
     negative:
      label: 'Ogólnie negatywne'
      accent: 'danger'
  ---
  ::
::
/tr>