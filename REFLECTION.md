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

# Week 7
1. Copy one rule from your firestore.rules (the order or the
menu rule) and explain it line by line: who is allowed, and which
condition stops everyone else.
- Rule from `firestore.rules`:
  ```text
  allow update: if ownsVendor(vendorId)
    || (
      isAdmin()
      && !request.resource.data.diff(resource.data).affectedKeys()
        .hasAny(['popularity'])
    );
  ```
- `ownsVendor(vendorId)` allows the signed-in stall owner to update the menu item, including popularity.
- `||` means the admin condition is an alternative; `isAdmin()` checks that the user is an admin.
- `diff(...).affectedKeys()` finds changed fields, and `!hasAny(['popularity'])` means admins may update only when popularity is unchanged.
- Everyone else is denied because they are neither the stall owner nor an admin; admins are also denied if they change popularity.

2. For users, vendors, menu and orders: who can read and who
can write each one, according to your rules?
- **Users:** A user can read their own profile; admins can read all profiles. Users can create their own profile with the `student` role and update it without changing their role. Only admins can delete profiles or change roles.
- **Vendors:** Anyone can read approved vendors; admins and the vendor owner can also read unapproved vendors. Admins can create, update, or delete vendors. A signed-in owner can create their own unapproved vendor and update it without changing its owner or approval status.
- **Menu:** Anyone can read menu items. Admins or the vendor owner can create or delete items. The vendor owner can update items; admins can update them only if they do not change `popularity`.
- **Orders:** Signed-in students can read their own orders, vendor owners can read orders for their stalls, and admins can read all orders. A student can create their own `Received` order if its vendor owner matches the vendor. Vendor owners can update only `status`; students can update only `pickupTime` while the order is `Received`, and can delete only their own `Received` orders. Admins have read access but no order write access.

3. Why is hiding the vendor buttons in React not enough to stop a
student changing a menu price? What actually stops it?
- Hiding the vendor buttons only changes what React displays. A student can still use browser tools or call Firestore directly to try changing the price. Firestore Security Rules check every database request on the server, regardless of what the page shows. For a menu update, the rules require the signed-in user to own the stall, or be an admin who does not change popularity. A student meets neither condition, so Firestore rejects the write.

# Week 8
1. List your tests (at least 3). For each: what it checks, and what
bug it would catch.
- The checkout tests check valid, missing, and out-of-hours values. It catches invalid orders being accepted or valid times being rejected.
- The MenuItemCard tests check its display, add-to-cart callback and sold-out button. They catch rendering and cart-action regressions.
- The ProtectedRoute tests check guest redirects and signed-in access. It catches private pages being exposed to guests.
- The sorting tests check ascending price, descending popularity and input immutability, where it also catch incorrect ordering or mutation.

2. Your deployment: the steps you ran, your live URL, and one
problem you hit (e.g. 404 on refresh) with its fix.
- I ran `npm run deploy`, which builds the app and deploys Hosting and Firestore rules.
- The live URL is https://campuseats-2410152.web.app.
- However, there is a problem on the direct-route refreshes.
- I fixed direct-route refreshes by adding a rewrite from `**` to `/index.html`, `/orders` then loaded and redirected guests to login.

3. One decision from Weeks 5–8 you would make differently now,
and why
- I would write and test Firestore rules earlier, because hiding controls in React does not prevent direct database requests. 
- I would also define who can read and write each collection before building its controls. 
- Then, I would test both allowed and denied cases in the emulator before deploying. 
- This would catch access-control gaps earlier and avoid relying on the UI for security.