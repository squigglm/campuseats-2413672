# Week 1 reflection
 
1. What is the difference between building a UI imperatively (plain DOM code) and declaratively 
(React)?

In plain DOM code, we must manually find an element and update the text. Example,
count = count + 1
total.a = count

With React, we describe how React should handles the updates. Example,
setTotal(count + 1)
 
2. Why must a component name start with a capital letter?
To distinguish between React components and HTML elements
 
3. What does a fragment <>...</> do, and why not just use a <div>?
Fragment groups elements together without adding box to the page, while <div> add a box that might affect the layout
 
4. Name one benefit of splitting the UI into small components.
Easier to maintain the code since each component handles specific parts.

# Week 6 reflection

1. What happens from the moment you click Place order until the new order appears on your Orders page

- Clicking Place order runs handleSubmit in CheckoutForm. It validates the form. If details valid, it calls onPlaceOrder which is connected to handlePlaceOrder in CartPage
- handlePlaceOrder first clears previous error message. It then calls placeOrders in orders.js and sent data (user, cart, details)
- placeOrders saves all the order for each vendor to Firestore
- After saving, clearCart empties the cart, then navigate opens OrdersPage
- OrdersPage gets logged-in user's orders through useMyOrders. Hook calls subscribeToMyOrders from orders.js. onSnapshot receives the orders from Firestore, sorts them newest first and passes back to hook
- Hook updates its orders state, OrdersPage displays the new order cards and its tracker

I never call setOrders myself when placing order because Firestore is the source of the data. I save through placeOrders, then the live listener (onSnapshot) will update the list to hook.

2. Why is orders a top-level collection, and why does each order copy vendorName and each item's name and price instead of storing IDs?

- Orders is a top-level collection because one user can order from several vendors. Putting orders together make it easier to find orders belonging to a user using studentUid rather than finding from each vendor
- It copy names instead of IDs to ensure that records is kept. Prices and names may change, so the original details are still recorded

3. Which Firestore path and fields hold its data, and which line of your code reads it? Paste that line

Firestore path: vendors/{vendorId}/menu/{itemId}
Fields: price (for price sorting), popularity (popularity sorting)

Code that sort and reads (in vendors.js):
- menuQuery = query(menuRef, orderBy('price', 'asc'))
- menuQuery = query(menuRef, orderBy('price', 'desc'))
- menuQuery = query(menuRef, orderBy('popularity', 'desc'))
- onSnapshot