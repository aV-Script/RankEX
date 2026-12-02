import { useEffect, useRef, useState } from 'react'
import { Button, Modal } from '../../../components/ui'
import { getDeletedItems, isDeleteNameConfirmed } from './deleteDialogModel'

/**
 * Dialog di conferma eliminazione cliente: elenca cosa viene cancellato (dalle
 * capability del modulo) e richiede di digitare il nome per abilitare la conferma.
 * Usa `Modal` (dal basso sotto `lg`, focus trap, Esc).
 */
export function DeleteDialog({ clientName, clientLabel = 'Cliente', capabilities, terminology, isDeleting = false, onConfirm, onCancel }) {
  const [typedName, setTypedName] = useState('')
  const nameInputRef = useRef(null)

  // Il focus trap di Modal porta il focus su "Chiudi" (primo controllo): l'effetto del padre gira dopo, il campo nome lo riprende
  useEffect(() => { nameInputRef.current?.focus() }, [])

  const deletedItems = getDeletedItems(capabilities, terminology)
  const canConfirm = isDeleteNameConfirmed(typedName, clientName)

  return (
    <Modal title={`Elimina ${clientLabel.toLowerCase()}`} onClose={onCancel}>
      <p className="font-body text-[13px] text-white/50 mb-3">
        Stai per eliminare <strong className="text-white">{clientName}</strong>.
        Questa azione è irreversibile e cancella:
      </p>
      <ul className="font-body text-[13px] text-white/70 mb-4 pl-5 list-disc">
        {deletedItems.map(item => <li key={item}>{item}</li>)}
      </ul>
      <label htmlFor="delete-dialog-name" className="block font-body text-[12px] text-white/50 mb-1.5">
        Scrivi il nome per confermare
      </label>
      <input
        id="delete-dialog-name"
        ref={nameInputRef}
        type="text"
        className="input-base mb-6"
        value={typedName}
        onChange={e => setTypedName(e.target.value)}
        autoComplete="off"
      />
      <div className="flex gap-3">
        <Button variant="neutral" className="flex-1" onClick={onCancel}>
          ANNULLA
        </Button>
        <Button variant="danger" className="flex-1" disabled={!canConfirm} loading={isDeleting} onClick={onConfirm}>
          ELIMINA DEFINITIVAMENTE
        </Button>
      </div>
    </Modal>
  )
}
