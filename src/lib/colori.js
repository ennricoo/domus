// Colori di una collezione come variabili CSS, con quelli del logo se mancano.
export const coloriDi = ({ colori = {} }) => ({
  '--fondo': colori.fondo ?? '#ffb813',
  '--testo': colori.testo ?? '#662c26',
  '--accento': colori.accento ?? '#f19301',
})
