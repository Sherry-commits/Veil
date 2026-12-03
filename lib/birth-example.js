export const exampleBirth = {
  date: '1998-12-13',
  time: '12:00',
  unknown: false,
  gender: 'female',
  city: 'Beijing',
  manual: false,
  zone: 'Asia/Shanghai',
  latitude: '39.91',
  longitude: '116.39',
  solar: true,
  dayBoundary: '00:00',
}

export const emptyBirth = { ...exampleBirth, date: '', time: '', gender: '' }
