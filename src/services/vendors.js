import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import { db } from '../firebase.js'

const list = (snapshot) =>
  snapshot.docs.map((document) => ({ id: document.id, ...document.data() }))

// Every subscribe function returns an unsubscribe function for useEffect cleanup.
export function subscribeToVendors(onData, onError) {
  const q = query(collection(db, 'vendors'), where('approved', '==', true))
  return onSnapshot(
    q,
    (snapshot) => onData(list(snapshot)),
    onError,
  )
}

export function subscribeToMyVendor(uid, onData, onError) {
  const q = query(collection(db, 'vendors'), where('ownerUid', '==', uid))
  return onSnapshot(q, (snapshot) => onData(list(snapshot)[0] ?? null), onError)
}

export function subscribeToPendingVendors(onData, onError) {
  const q = query(collection(db, 'vendors'), where('approved', '==', false))
  return onSnapshot(q, (snapshot) => onData(list(snapshot)), onError)
}

export function applyAsVendor(user, { name, location, openHours }) {
  return addDoc(collection(db, 'vendors'), {
    name,
    location,
    openHours,
    isOpen: false,
    approved: false,
    ownerUid: user.uid,
    createdAt: serverTimestamp(),
  })
}

// Approve the stall AND make its owner a vendor: both or neither.
export async function approveVendor(vendor) {
  const batch = writeBatch(db)
  batch.update(doc(db, 'vendors', vendor.id), { approved: true })
  batch.update(doc(db, 'users', vendor.ownerUid), { role: 'vendor' })
  await batch.commit()
}

export const setVendorOpen = (vendorId, isOpen) =>
  updateDoc(doc(db, 'vendors', vendorId), { isOpen })

export async function addMenuItem(vendorId, item) {
  const ref = doc(collection(db, 'vendors', vendorId, 'menu'))
  await setDoc(ref, {
    ...item,
    photoUrl: item.photoUrl || null,
    available: true,
    popularity: item.popularity ?? 0,
  })
}

export const setItemAvailable = (vendorId, itemId, available) =>
  updateDoc(doc(db, 'vendors', vendorId, 'menu', itemId), { available })

export const setMenuItemPopularity = (vendorId, itemId, popularity) =>
  updateDoc(doc(db, 'vendors', vendorId, 'menu', itemId), { popularity })

export const deleteMenuItem = (vendorId, itemId) =>
  deleteDoc(doc(db, 'vendors', vendorId, 'menu', itemId))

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
    batch.set(doc(db, 'vendors', id), { ...vendor, approved: true, ownerUid: null })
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
