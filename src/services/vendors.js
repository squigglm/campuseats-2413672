import { collection, doc, onSnapshot, writeBatch, query, orderBy} from 'firebase/firestore'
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
  // TODO 1: copy subscribeToVendors, but listen to collection(db, 'vendors', vendorId, 'menu')
  // Hint: map each doc to ({ id: d.id, vendorId, ...d.data() }) so the cart knows the vendor.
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

// One-off: copy public/api/vendors.json into Firestore. A batch writes all or nothing.
export async function seedDemoData(vendors) {
  const batch = writeBatch(db)
  for (const { menu, id, ...vendor } of vendors) {
    batch.set(doc(db, 'vendors', id), vendor)
    for (const { id: itemId, ...item } of menu) {
      batch.set(doc(db, 'vendors', id, 'menu', itemId), item)
    }
  }
  await batch.commit()
}