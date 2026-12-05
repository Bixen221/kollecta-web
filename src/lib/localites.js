// Repères approximatifs pour retrouver la localité la plus proche d'une position GPS,
// sans service externe. Les quartiers de Dakar d'abord, puis les grandes villes.
export const QUARTIERS_DAKAR = [
  ['Plateau', 14.6681, -17.4316], ['Médina', 14.6833, -17.4500], ['Fass', 14.6900, -17.4430],
  ['Fann', 14.6930, -17.4640], ['Point E', 14.6950, -17.4560], ['Mermoz', 14.7080, -17.4750],
  ['HLM', 14.7110, -17.4440], ['Sacré-Cœur', 14.7170, -17.4680], ['Liberté', 14.7210, -17.4570],
  ['Hann', 14.7200, -17.4300], ['Ouakam', 14.7240, -17.4900], ['Grand Yoff', 14.7330, -17.4500],
  ['Almadies', 14.7440, -17.5250], ['Ngor', 14.7470, -17.5130], ['Yoff', 14.7570, -17.4720],
  ['Parcelles Assainies', 14.7640, -17.4380],
];

export const VILLES = [
  ['Dakar', 14.6928, -17.4467], ['Pikine', 14.7549, -17.3900], ['Guédiawaye', 14.7716, -17.3995],
  ['Keur Massar', 14.7830, -17.3170], ['Rufisque', 14.7156, -17.2733], ['Thiès', 14.7910, -16.9359],
  ['Mbour', 14.4198, -16.9640], ['Saint-Louis', 16.0326, -16.4818], ['Kaolack', 14.1652, -16.0726],
  ['Ziguinchor', 12.5681, -16.2719], ['Touba', 14.8500, -15.8833], ['Diourbel', 14.6553, -16.2314],
  ['Louga', 15.6144, -16.2286], ['Fatick', 14.3390, -16.4111], ['Kaffrine', 14.1059, -15.5508],
  ['Tambacounda', 13.7707, -13.6673], ['Kolda', 12.8939, -14.9406], ['Sédhiou', 12.7081, -15.5569],
  ['Matam', 15.6559, -13.2554], ['Kédougou', 12.5556, -12.1743],
];

function distanceKm(a1, o1, a2, o2) {
  const r = Math.PI / 180, dLat = (a2 - a1) * r, dLon = (o2 - o1) * r;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a1 * r) * Math.cos(a2 * r) * Math.sin(dLon / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

function plusProche(liste, lat, lon) {
  return liste.reduce((best, [nom, a, o]) => {
    const d = distanceKm(lat, lon, a, o);
    return d < best.d ? { nom, d } : best;
  }, { nom: null, d: Infinity });
}

// Renvoie { ville, quartier } ; quartier seulement si on est clairement dans Dakar.
export function localiteDepuisPosition(lat, lon) {
  const v = plusProche(VILLES, lat, lon);
  const q = plusProche(QUARTIERS_DAKAR, lat, lon);
  if (q.d <= 2.5) return { ville: 'Dakar', quartier: q.nom };
  return { ville: v.nom, quartier: '' };
}
