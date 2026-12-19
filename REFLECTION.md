# Week 1 reflection

Answer each question in 1–3 sentences, in your own words.

1. What is the difference between building a UI imperatively (plain DOM code) and declaratively (React)?
Building a Ui imperatively is about writing step by steps instructions for how to change the interface. Building a Ui declaratively means defining what the UI should look like based on current data and letting the framework handle the updates.

2. Why must a component name start with a capital letter?
This is because React treats components starting with lowercase letters as native HTML tags (like <div> or <span>), whereas a capital letter tells React to treat it as a custom user-defined component.

3. What does a fragment <>...</> do, and why not just use a <div>?
It lets multiple elements to be grouped without adding an extra node to the DOM, whereas a <div> always creates a real DOM element that can disrupt CSS layouts.

4. Name one benefit of splitting the UI into small components.
It improves code reusability and maintainability by enabling to build, test, and update individual pieces of the UI independently.

# Week 6
1. Explain, step by step, what happens from the moment you click Place order until the new order appears on your Orders page. Name the functions in your own code that run, and say why you never call setOrders yourself.
- When Place order is clicked, it submits the checkout form then handleSubmit in CheckoutForm.jsx prevents the page reload, validates the fields, and calls the onPlaceOrder handler.
- handlePlaceOrder in CartPage.jsx awaits placeOrders(user, cart, details) from orders.js.
- placeOrders groups cart items by vendor, creates one order document per vendor, and commits them together to Firestore.
- After the write succeeds, handlePlaceOrder calls clearCart() in CartProvider.jsx and navigates to /orders. If it fails, it displays an error and leaves the cart intact.
- OrdersPage in OrdersPage.jsx calls useMyOrders() in useMyOrders.js. That hook subscribes to the signed-in user’s orders through subscribeToMyOrders in orders.js.
- The functions that run are handleSubmit, handlePlaceOrder, placeOrders, clearCart, OrdersPage, useMyOrders, subscribeToMyOrders and setOrders.
- setOrders is never called myself because Firestore is the source of truth, so its live subscription updates the UI.

2. Why is orders a top-level collection, and why does each order copy vendorName and each item’s name and price instead of storing only IDs?
- One checkout can cover multiple stalls, so keeping `orders` at the top level lets `subscribeToMyOrders` pull all of a student's orders in a single `where('studentUid', '==', uid)` listener.
- Direct `orders/{orderId}` paths keep `changePickupTime` and `cancelOrder` straightforward without needing a vendor ID up front or cross-vendor collection-group queries.
- Top-level order docs are easier to lock down later in Week 7 by `studentUid` and `status == 'Received'`.
- Copying `vendorName` plus each item's `name` and `price` locks in what the student actually saw and paid at checkout, even if a shop edits prices or renames dishes later.
- Past receipts stay intact instead of breaking or showing blank fields if an item is pulled from `vendors/{vendorId}/menu`.
- `OrdersPage` can render everything from one snapshot without extra lookups or N+1 reads.

3. Your personal feature: which Firestore path and fields hold its data, and which line of your code reads it? Paste that line.
- My personal feature is sort by price or popularity.
- The firestore path and fields that hold its data is vendors/{vendorId}/menu/{itemId}.
- Line of code that reads it:
const menuCollection = collection(db, 'vendors', vendorId, 'menu')
const menuQuery = sortBy === 'price-low'
  ? query(menuCollection, orderBy('price'))
  : sortBy === 'price-high'
    ? query(menuCollection, orderBy('price', 'desc'))
    : query(menuCollection, orderBy('popularity', 'desc'))