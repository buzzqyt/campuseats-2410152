# AI usage log

Using AI never costs marks; a vague or missing log does.
Add a new section every week, before you tag. Did not use AI? Write "None" under Tool(s).

## Week 1
- Tool(s): None
- What I asked for:
- What I kept, changed or rejected, and why:
- One thing the AI got wrong and how I fixed it:

## Week 2
- Tool(s): Gemini
- What I asked for: How to fix the UI showing same menu for both Kafe Mahallah Salahuddin and Kafe Mahallah Aminah
- What I kept, changed or rejected, and why: I changed the hard-coded object inside MenuItemCard.jsx file because I am now passing item as a prop in the function signature ({ item, onAdd })
- One thing the AI got wrong and how I fixed it: It said the problem is typo in VendorCard.jsx when actually there is no typo at all.

## Week 3
- Tool(s): Copilot
- What I asked for: Why the interface is white
- What I kept, changed or rejected, and why: I added a square bracket (]) because it was missing
- One thing the AI got wrong and how I fixed it: none

## Week 4
- Tool(s): Gemini
- What I asked for: How to add personal feature
- What I kept, changed or rejected, and why: I added sorting menu items by popularity or price, and saved the selected sort in local storage so it stays selected after refreshing or navigating between vendors.
- One thing the AI got wrong and how I fixed it: none

## Week 5
- Tool(s): Copilot
- What I asked for: Help setting up Firebase authentication, including login and registration pages, protected routes, and auth controls in the header.
- What I kept, changed or rejected, and why: I added the auth context, provider, hook, error messages, login and registration pages, protected route, and route/header updates. I still need to replace the Firebase config placeholders with my project values.
- One thing the AI got wrong and how I fixed it: It said the build passed after adding LoginPage, but the page was not routed yet, so the build did not include it. I added the auth routes to App.jsx and ran the build again.

## Week 6
- Tool(s): Copilot
- What I asked for: Help implementing vendor applications, admin approval, a vendor dashboard with order and menu management, and Firestore security rules.
- What I kept, changed or rejected, and why: I added profile roles, the vendor application and approval flow, vendor order and menu management, and rules for users, vendors, menus, and orders.
- One thing the AI got wrong and how I fixed it: -

## Week 7
- Tool(s): Copilot
- What I asked for: Add popularity editing to the vendor dashboard and prevent students from changing popularity.
- What I kept, changed or rejected, and why: I added a dashboard control for popularity and a Firestore rule that permits only the shop owner to update it. I tested the rule in the Firestore emulator and published it.
- One thing the AI got wrong and how I fixed it: -

## Week 8
- Tool(s): Copilot
- What I asked for: Add tests for checkout, menu cards, route access, and sorting, and deploy the app.
- What I kept, changed or rejected, and why: I memoized menu cards, stabilized cart callbacks, lazy-loaded pages, extracted pure checkout and sorting functions, added tests, and deployed to Firebase Hosting.
- One thing the AI got wrong and how I fixed it: The first menu card test run failed because tests were not cleaned up between cases. I added cleanup to `src/setupTests.js`.


