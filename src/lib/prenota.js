import { reactive } from 'vue'

export const prenota = reactive({ aperta: false, chiave: '', nota: '' })

export function apriPrenota({ pezzo = null, nota = '' } = {}) {
  prenota.chiave = pezzo?.chiave ?? ''
  prenota.nota = nota
  prenota.aperta = true
}
