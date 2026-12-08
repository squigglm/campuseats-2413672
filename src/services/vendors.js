import { collection, doc, onSnapshot, writeBatch, query, orderBy, where, addDoc, setDoc, updateDoc, deleteDoc, serverTimestamp} from 'firebase/firestore'
import { db } from '../firebase.js'

const list = (snapshot) =>
  snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))

//Show only approved vendors
export function subscribeToVendors(onData, onError) {
  const q = query(
    collection(db, 'vendors'),
    where('approved', '==', true),  )
  return onSnapshot(q, (snapshot) => onData(list(snapshot)), onError)
}
 
// Listen to one vendor's details
export function subscribeToVendor(vendorId, onData, onError) {
  return onSnapshot(
    doc(db, 'vendors', vendorId),
    (snapshot) =>
      onData(
        snapshot.exists()
          ? { id: snapshot.id, ...snapshot.data() }
          : null,
      ),
    onError,
  )
}
 
//Listen to a vendor's menu using the selected sorting option
export function subscribeToMenu(vendorId, sortBy, onData, onError) {
  const menuSort = collection(db, 'vendors', vendorId, 'menu')
  let menuQuery = menuSort

  if (sortBy === 'price-low') {
      menuQuery = query(menuSort, orderBy('price', 'asc'))
    } else if (sortBy === 'price-high') {
      menuQuery = query(menuSort, orderBy('price', 'desc'))
    } else if (sortBy === 'popular') {
      menuQuery = query(menuSort, orderBy('popularity', 'desc'))
    }
    
    return onSnapshot(
      menuQuery,
      (snapshot) =>
        onData(
          snapshot.docs.map((d) => ({
            id: d.id,
            vendorId,
            ...d.data(),
          }))
        ),
      onError,
    )
}

// Find the signed-in owner's vendor
export function subscribeToMyVendor(uid, onData, onError) {
  const q = query(
    collection(db, 'vendors'),
    where('ownerUid', '==', uid),
  )

  return onSnapshot(
    q,
    (snapshot) => onData(list(snapshot)[0] ?? null),
    onError,
  )
}

// Find vendors waiting for approval
export function subscribeToPendingVendors(onData, onError) {
  const q = query(
    collection(db, 'vendors'),
    where('approved', '==', false),
  )

  return onSnapshot(q, (snapshot) => onData(list(snapshot)), onError)
}

// Submit a vendor application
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

// Approve the vendor and change the owner's role together
export async function approveVendor(vendor) {
  const batch = writeBatch(db)

  batch.update(doc(db, 'vendors', vendor.id), {
    approved: true,
  })

  batch.update(doc(db, 'users', vendor.ownerUid), {
    role: 'vendor',
  })

  await batch.commit()
}

// Open or close the vendor
export const setVendorOpen = (vendorId, isOpen) =>
  updateDoc(doc(db, 'vendors', vendorId), { isOpen })

// Add a menu item
export async function addMenuItem(vendorId, item) {
  const ref = doc(collection(db, 'vendors', vendorId, 'menu'))

  await setDoc(ref, {
    ...item,
    photoUrl: item.photoUrl || null,
    available: true,
  })
}

// Change a menu item's availability
export const setItemAvailable = (vendorId, itemId, available) =>
  updateDoc(doc(db, 'vendors', vendorId, 'menu', itemId), {
    available,
  })

// Delete a menu item
export const deleteMenuItem = (vendorId, itemId) =>
  deleteDoc(doc(db, 'vendors', vendorId, 'menu', itemId))

// Copy demo vendors and their menus into Firestore
export async function seedDemoData(vendors) {
  const batch = writeBatch(db)

  for (const { menu, id, ...vendor } of vendors) {
    batch.set(doc(db, 'vendors', id), {
      ...vendor,
      approved: true,
      ownerUid: null,
    })

    for (const { id: itemId, ...item } of menu) {
      batch.set(doc(db, 'vendors', id, 'menu', itemId), item)
    }
  }

  await batch.commit()
}