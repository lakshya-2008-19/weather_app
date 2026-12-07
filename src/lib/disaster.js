// Disaster helpers: alerts, emergency numbers, official sources, and checklist items.

// Look at the current weather and return a list of warnings.
// Each warning has a title, a level, and what the user should do.
export function getAlerts(current, theme, rainChance) {
  const alerts = []
  const temp = current.temperature_2m
  const wind = current.wind_speed_10m
  const rain = rainChance ?? 0

  if (theme === 'storm') {
    alerts.push({
      level: 'high',
      title: 'Thunderstorm warning',
      action: 'Stay indoors, unplug electronics, and stay away from windows.',
    })
  }

  if (rain >= 70 || theme === 'rain') {
    alerts.push({
      level: rain >= 70 ? 'high' : 'low',
      title: 'Heavy rain possible',
      action: 'Avoid low roads and underpasses. Keep an umbrella and a waterproof bag ready.',
    })
  }

  if (temp >= 38) {
    alerts.push({
      level: 'high',
      title: 'Extreme heat',
      action: 'Drink water often, stay in the shade, and check on elderly neighbors.',
    })
  } else if (temp >= 33) {
    alerts.push({
      level: 'low',
      title: 'Hot weather',
      action: 'Drink plenty of water and avoid going out in the afternoon.',
    })
  }

  if (temp <= -10) {
    alerts.push({
      level: 'high',
      title: 'Extreme cold',
      action: 'Wear layers, cover your skin, and keep your heating safe.',
    })
  }

  if (wind >= 60) {
    alerts.push({
      level: 'high',
      title: 'Strong winds',
      action: 'Stay away from trees and loose objects. Secure things outside.',
    })
  } else if (wind >= 40) {
    alerts.push({
      level: 'low',
      title: 'Windy',
      action: 'Be careful with umbrellas and loose items outdoors.',
    })
  }

  if (theme === 'fog') {
    alerts.push({
      level: 'low',
      title: 'Low visibility',
      action: 'Drive slowly with lights on. Walk carefully near roads.',
    })
  }

  if (theme === 'snow') {
    alerts.push({
      level: 'low',
      title: 'Snow and ice',
      action: 'Watch for slippery sidewalks and roads.',
    })
  }

  return alerts
}

// Emergency numbers and official weather or disaster sources for each country.
// Please double-check these before a real launch.
export const EMERGENCY_INFO = {
  India: {
    number: '112',
    note: 'One number for police, fire, and ambulance.',
    source: { name: 'NDMA India', url: 'https://ndma.gov.in' },
  },
  Japan: {
    number: '119',
    note: 'Fire and ambulance. Police is 110.',
    source: { name: 'Japan Meteorological Agency', url: 'https://www.jma.go.jp' },
  },
  'South Korea': {
    number: '112',
    note: 'Police. Fire and ambulance is 119.',
    source: { name: 'Korea Meteorological Administration', url: 'https://www.kma.go.kr' },
  },
  'United Kingdom': {
    number: '999',
    note: '112 also works from a mobile phone.',
    source: { name: 'Met Office', url: 'https://www.metoffice.gov.uk' },
  },
  France: {
    number: '112',
    note: 'EU emergency number. Ambulance is 15, fire is 18.',
    source: { name: 'Météo-France', url: 'https://meteofrance.com' },
  },
  'United States': {
    number: '911',
    note: 'Police, fire, and ambulance.',
    source: { name: 'FEMA', url: 'https://www.fema.gov' },
  },
  Australia: {
    number: '000',
    note: '112 also works from a mobile phone.',
    source: { name: 'Bureau of Meteorology', url: 'https://www.bom.gov.au' },
  },
}

// Default checklist items (the user ticks these off)
export const CHECKLIST_ITEMS = [
  'Drinking water (3 days)',
  'Non-perishable food (3 days)',
  'Medicines and prescriptions',
  'First aid kit',
  'Power bank and charger',
  'Flashlight and spare batteries',
  'Copies of important documents',
  'Cash in small notes',
  'Phone numbers written on paper',
]
