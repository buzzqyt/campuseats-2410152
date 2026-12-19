import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  writeBatch,
} from 'firebase/firestore'
import { db } from '../firebase.js'

// Every subscribe function returns an unsubscribe function for useEffect cleanup.
export function subscribeToVendors(onData, onError) {
  return onSnapshot(
    collection(db, 'vendors'),
    (snapshot) => onData(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  )
}

export function subscribeToVendor(vendorId, onData, onError) {
  return onSnapshot(
    doc(db, 'vendors', vendorId),
    (snap) => onData(snap.exists() ? { id: snap.id, ...snap.data() } : null),
    onError,
  )
}

// Menus are a subcollection: vendors/{vendorId}/menu/{itemId}
export function subscribeToMenu(vendorId, sortBy, onData, onError) {
  const menuCollection = collection(db, 'vendors', vendorId, 'menu')
  const menuQuery = sortBy === 'price-low'
    ? query(menuCollection, orderBy('price'))
    : sortBy === 'price-high'
      ? query(menuCollection, orderBy('price', 'desc'))
      : query(menuCollection, orderBy('popularity', 'desc'))

  return onSnapshot(
    menuQuery,
    (snapshot) =>
      onData(snapshot.docs.map((d) => ({ id: d.id, vendorId, ...d.data() }))),
    onError,
  )
}

// One-off: copy public/api/vendors.json into Firestore. A batch writes all or
// nothing.
export async function seedDemoData(vendors) {
  const batch = writeBatch(db)
  for (const { menu, id, ...vendor } of vendors) {
    batch.set(doc(db, 'vendors', id), vendor)
    for (const [index, { id: itemId, ...item }] of menu.entries()) {
      const popularity = Number.isFinite(item.popularity)
        ? item.popularity
        : menu.length - index
      batch.set(doc(db, 'vendors', id, 'menu', itemId), { ...item, popularity })
    }
  }
  await batch.commit()
}

export async function backfillMenuPopularity() {
  const vendorsSnapshot = await getDocs(collection(db, 'vendors'))
  const menuSnapshots = await Promise.all(
    vendorsSnapshot.docs.map((vendor) =>
      getDocs(collection(db, 'vendors', vendor.id, 'menu')),
    ),
  )

  const missingPopularity = []
  for (const snapshot of menuSnapshots) {
    snapshot.docs.forEach((item, index) => {
      if (!Number.isFinite(item.data().popularity)) {
        missingPopularity.push({
          ref: item.ref,
          popularity: snapshot.size - index,
        })
      }
    })
  }

  if (missingPopularity.length === 0) return 0

  const batch = writeBatch(db)
  for (const { ref, popularity } of missingPopularity) {
    batch.update(ref, { popularity })
  }
  await batch.commit()
  return missingPopularity.length
}
