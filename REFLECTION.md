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

# Week 7 reflection
1. Copy one rule from your firestore.rules (the order or the 
menu rule) and explain it line by line: who is allowed, and which 
condition stops everyone else.

Menu rule

- match /menu/{itemId}      :Rule applies to each menu item inside a vendor shop
- allow read: if true;      :Everyone can view the menu
- allow write: if isAdmin()     :Only Admins can add, update or delete menu items
- || signedIn() && vendorOwner(vendorId) == request.auth.uid        :Or the shop owners

From the rule, anyone who is not admin or vendor owner are only allowed to read.
Only admin or vendor owner could add, update or delete menu items.

2. For users, vendors, menu and orders: who can read and who can write each one, according to your rules?

- users
    > read: Users can read their own profile. Admins can read all profiles.
    > write: Users can create their own profile with the role student. Admins can update or delete any profile and can approve account as vendor or admin.
- vendors
    > read: Everyone can read approved shops. Admins can read all shops and approve request to open shop.
    > write: Signed-in users can apply to open shop under their own UID but not yet appear if not approved by admins. The shop will appear if Admins approve. Owners can update their shop but cannot change its account approval or owner of shop. Admins can create, update or delete shops.
- menu
    > read: Everyone
    > write: The shop owner or an admin can add, update or delete menu items.
- orders
    > read: The student who placed the order, its vendor owner, or an admin.
    > write: Signed-in users can create orders under their own UID. Vendor owners can update only the status. Students can update only pickup time or delete their own order while it is Received.

3. Why is hiding the vendor buttons in React not enough to stop a student changing a menu price? What actually stops it?

- Hiding vendor buttons in React only removes them from the screen
- A student can still send a request directly to Firestore to change menu price
- Firestore security rules check whether the person is admin or shop owner
- Firestore will reject the change if not admin or shop owner

## Week 8 reflection
1. List your tests (at least 3). For each: what it checks, and what bug it would catch.

- Pickup time outside opening hours
    > check: Time outside opening hours produces a pickup-time error
    > catch: Orders outside opening hours accepted
- Missing field in checkout
    > check: Empty name/mahallah/pickup time, each will produce error
    > catch: Form accepts incomplete details
- Price sorting
    > check: Price appear from low to high or high to low, as selected
    > catch: Item appears in the wrong price order

2. Your deployment: the steps you ran, your live URL, and one 
problem you hit (e.g. 404 on refresh) with its fix.

- Steps: Using 'npm run build' and logged in using 'firebase login', set up hosting with 'firebase init hosting'. I select existing project and used dist as public directory. I chose Yes for single-page app option. Then ran 'firebase deploy --only hosting'
- Live URL: https://campuseats-2413672.web.app
- Problem and fix: My build failed at first because the import and export of CartProvider did not match. I added 'default' to CartProvider export to match the import in App.jsx

3. One decision from Weeks 5–8 you would make differently now, and why.

I would write tests earlier to check smaller parts as I added them. This would help me catch mistakes earlier and feel more confident when changing code.