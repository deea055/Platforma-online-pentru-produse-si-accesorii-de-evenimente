
import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { fetchProdus, updateProdus, deleteProdus } from '../api.js'

import PersonalizareCadou from '../components/PersonalizareCadou.jsx'
import EditorInvitatie from '../components/EditorInvitatie.jsx'
import ProdusForm from '../components/ProdusForm.jsx'

import styles from './ProdusDetaliuPage.module.css'

// Normalizeaza textele pentru compararea numelor fara diacritice.
function normalizeazaText(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
}

// Alege fotografia potrivita in functie de categoria produsului.
function obtineImagineProdus(produs) {
  const tip = normalizeazaText(produs.tip)

  if (tip.includes('accesor')) return '/images/cutie-cadou.png'
  if (tip.includes('lum')) return '/images/lumanare-produs.png'

  return null
}

function ProdusDetaliuPage() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [dateProdus, setDateProdus] = useState({
    id: null,
    produs: null,
    error: null,
  })

  const [editare, setEditare] = useState(false)
  const [eroareActiune, setEroareActiune] = useState('')

  const loading = dateProdus.id !== id
  const produs = loading ? null : dateProdus.produs
  const error = loading ? null : dateProdus.error

  const numeProdus = normalizeazaText(produs?.nume?.trim())
  const esteInvitatie = numeProdus === 'invitatie de nunta'
  const esteCadou = numeProdus.startsWith('cutie cadou personalizata')

  const imagineProdus =
    produs && !esteInvitatie
      ? obtineImagineProdus(produs)
      : null

  // Incarca produsul selectat din MariaDB.
  useEffect(() => {
    let ignore = false

    async function incarcaProdus() {
      try {
        const date = await fetchProdus(id)

        if (!ignore) {
          setDateProdus({ id, produs: date, error: null })
        }
      } catch (err) {
        if (!ignore) {
          setDateProdus({ id, produs: null, error: err.message })
        }
      }
    }

    incarcaProdus()

    return () => {
      ignore = true
    }
  }, [id])

  // Salveaza modificarile produsului prin PATCH.
  async function salveazaProdus(dateModificate) {
    try {
      const actualizat = await updateProdus(id, dateModificate)

      setDateProdus({
        id,
        produs: actualizat,
        error: null,
      })

      setEditare(false)
      setEroareActiune('')
    } catch (err) {
      setEroareActiune(err.message)
      throw err
    }
  }

  // Sterge produsul din MariaDB.
  async function stergeProdusCurent() {
    if (!window.confirm('Sigur doresti sa stergi acest produs?')) {
      return
    }

    try {
      await deleteProdus(id)
      navigate('/')
    } catch (err) {
      setEroareActiune(err.message)
    }
  }

  return (
    <section
      className={`${styles.panel} ${esteCadou ? styles.panelCadou : ''}`}
    >
      {loading && (
        <p className="info" data-testid="loading">
          Se incarca detaliile produsului...
        </p>
      )}

      {error && (
        <p className="error" data-testid="error">
          Eroare: {error}
        </p>
      )}

      {!loading && !error && produs && (
        <div data-testid="detail">
          <h2 data-testid="detail-title">{produs.nume}</h2>

          <p>
            <strong>Tip produs:</strong> {produs.tip}
          </p>

          <p>
            <strong>Disponibilitate:</strong>{' '}
            {produs.indisponibil ? 'Indisponibil' : 'Disponibil'}
          </p>

          <p>
            <strong>ID produs:</strong> {produs.id}
          </p>

          {/* Editarea foloseste formularul comun din aplicatie. */}
          {!editare ? (
            <button
              type="button"
              className={styles.editButton}
              onClick={() => {
                setEroareActiune('')
                setEditare(true)
              }}
              data-testid="detail-edit"
            >
              Editeaza produsul
            </button>
          ) : (
            <ProdusForm
              produsEditare={produs}
              onUpdate={salveazaProdus}
              onCancel={() => {
                setEditare(false)
                setEroareActiune('')
              }}
            />
          )}

          {eroareActiune && (
            <p className="error">{eroareActiune}</p>
          )}

          <button
            type="button"
            className={styles.cancelButton}
            onClick={stergeProdusCurent}
            data-testid="detail-delete"
          >
            Sterge produsul
          </button>

          {/* Pastram formularul si fotografia pentru cadouri. */}
          {esteCadou ? (
            <div className={styles.cadouLayout}>
              <div className={styles.cadouImagine}>
                <img
                  src={imagineProdus}
                  alt={produs.nume}
                  className={styles.imagineProdus}
                />
              </div>

              <div className={styles.cadouFormular}>
                <PersonalizareCadou produs={produs} />
              </div>
            </div>
          ) : (
            imagineProdus && (
              <div className={styles.imagineContainer}>
                <img
                  src={imagineProdus}
                  alt={produs.nume}
                  className={styles.imagineProdus}
                />
              </div>
            )
          )}

          {/* Pastram editorul original pentru invitatii. */}
          {esteInvitatie && <EditorInvitatie />}
        </div>
      )}

      <Link to="/" className={styles.backLink}>
        Inapoi la produse
      </Link>
    </section>
  )
}

export default ProdusDetaliuPage
