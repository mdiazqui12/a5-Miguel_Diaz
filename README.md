# A5
## Authors
Names: [Miguel Diaz]

Emails: [mdiazqui@uci.edu]

Note: the README template uses the word "app" to mean the "website" OR "mobile app" you build for this project.

## Project Basics
1. What framework(s) did you use?

I used Ionic 9 along with Angular 22, and wrote the program in TypeScript. I also used Chart.js for the pie charts, the browser's built in IndexedDB for saving data, and Capacitor Local Notifications for the return reminders.


2. How can we run your app? Let us know any packages that need to be installed, what folder to start in, and either what file to open or what command(s) to run.

Start in the "receipts" folder (the Ionic project is inside it). Run "npm install" in the terminal, then run in the terminal "ionic serve". If the Ionic CLI is not installed, run "npm install -g @ionic/cli" first. The app opens at http://localhost:8100. There is no backend or account, because everything is saved in the browser. Please allow notifications when the browser asks, so the item return alerts can be seen. The app starts empty, so tap the + button to add a receipts.


3. How long, in hours, did it take you to complete this assignment?

About 23 hours. 

4. What online resources did you consult when completing this assignment? List specific URLs, and cite example queries given to any AI tools.

I used Claude (Anthropic) throughout this project. I asked it to help me plan the scope of the app, set up the Ionic project, help debug the application, and used for explanations for things such as adding charts, reminders, etc. 

Example queries: "I want to build a receipt scanning app in Ionic, what should be realistic and key implementations I should strive to implement?" "how do I group receipts from the same store even when the name is typed differently?", "how do I save photos and receipt data so they stay after a refresh?", "how do I draw a pie chart with Chart.js in an Angular app?", "how do I schedule a notification before a return deadline?"

Ionic Angular quickstart: https://ionicframework.com/docs/angular/quickstart
Ionic Storage (IndexedDB): https://github.com/ionic-team/ionic-storage
Chart.js: https://www.chartjs.org/docs/latest/
Fontsource (fonts you install): https://fontsource.org/
Capacitor Local Notifications: https://capacitorjs.com/docs/apis/local-notifications
Tesseract.js (OCR in the browser): https://github.com/naptha/tesseract.js
Screen Wake Lock API (for Show Receipt mode): https://developer.mozilla.org/en-US/docs/Web/API/Screen_Wake_Lock_API
capture attribute on file inputs (taking a photo in a mobile browser): https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/capture
Ionic theming: https://ionicframework.com/docs/theming/basics
Apple Human Interface Guidelines: https://developer.apple.com/design/human-interface-guidelines/
Web Content Accessibility Guidelines quick reference: https://www.w3.org/WAI/WCAG22/quickref/

5. What classmates or other individuals did you consult as part of this assignment? What did you discuss?

I discussed key implementations and features I could introduce to the program to make a more memorable user experience with my girlfriend. I also discussed the application layout and color pallets with my girlfrend.  

## Requirements
### Overall
6. How many assignment points do you believe you completed (replace the *'s with your numbers)?

10/10
- 1/1 Styling
- 1/1 Re-used Component
- 1/1 Multiple pages
- 2/2 Interactivity
- 3/3 Advanced feature
- 2/2 Use of design/ accessibility principle (1 base + 1 bonus)
- 2/2 Overall compelling submission (1 base + 1 bonus)

### Part 1: Styling
7. In a couple of sentences, describe what **styling** you applied to your app to differentiate it from your framework's default components. Make sure to point out your colors, font, and other CSS property.

My goal for this project was to create an application that was simple and easy to understand and manuver. I used colors that are easy to look at while remaining the center of attention for the application. I tried to imitate the recipt color background (#FBF7EF), ink black text (#1F2430), a money green (#1E8E5A), and an amber highlight in light mode. In dark mode, the application uses a dark ink background and a lighter green. The font is Space Mono, used for headings, store names, and amounts, while paragraph text stays as default. Other CSS properties: dashed "perforation" borders under the title bars, the tab bar, cards, and dividers, rounded corners and using shadows on cards and buttons. These are set once in the theme variables and global styles, so they replace the Ionic defaults for all pages.


### Part 2: Basic features
In a couple of sentences each, describe your app's ...

8. re-usable components.

"app-receipt-card" is one component used in three places: 
    the Receipts list, every store folder page, and "Upcoming item return deadlines" list on the Reminders page. It shows important information to the user such as the store, date, total, a category color, a pin if the receipt is important, and the return window if applicable. It also links to the receipt's page.


9. pages.

There are multiple pages that separate different functions, such as the Receipts page, (the home tab, with search and filters), Stores page (a folder for each store), Spending page (pie charts for spending info), a store folder page (totals and a monthly chart), the add and edit receipt form, the receipt detail page, the full screen Show Receipt page, and the Return Reminders page. The three tabs are in a bottom tab bar, and the other pages are reached by tapping a card, the + button, or the bell button.


10. interactive feature(s).

A person can search receipts by store, date, amount, category, or notes, and narrow them with a date range, a category, or a "pinned only" filter for easier user interaction. Users can add, edit, and delete receipts as they like, (delete asks first and offers an Undo), pin important receipts, take or choose a photo from gallery/storage, switch the spending charts between categories and stores, and turn the return reminders on and off. When typing a store name, the app suggests saved stores so receipts land in the right folder, and it fills in the category from that store's last receipt.


### Part 3: Advanced feature
11. What advanced feature did your app implement? In **about a paragraph**, describe the feature, making sure to justify how it meaningfully impacts the user experience.

My app uses two advanced features together, such as saved data in IndexedDB and a native device resource (local notifications). Every receipt is saved as a JSON object, and its photo is saved as a resized image blob in the browser's IndexedDB. This was done to ensure that all images where avaliable after a refreshing or restarting the application. This matters because the whole purpose of the app is to find a receipt at the users convenience, like at a store counter when a return receipt is needed. Receipts from the same store are grouped automatically, and the spending charts are built from the saved data. The second feature is return reminders, such as when a receipt has a return window, the app schedules a notification at 9:00 AM, 1, 3, or 7 days before the deadline (the user selects an option), and it reschedules whenever receipts change. This changes the experience from just storing receipts to helping people not lose money by missing a return deadline. In a browser, notifications show while the app is open, so the demo video uses the "Send a test reminder" button to show the notification feature in action.


### Part 4: Design & accessibility
12. In about a paragraph, describe the design or accessibility principle that your app demonstrates, making sure to justify both **WHY that principle mattered** to prioritize for your app specifically, and HOW that principle is demonstrated in your app's functionality.

I prioritized two principles. The first is accessibility, because people most need a receipt in a rushed or stressful moment, such as at a store counter. Possible users could be older or have vision problems. The full screen Show Receipt mode shows the store, total, and date in very large black text on a white background no matter the theme, has a big Close button, allows pinch to zoom on the photo, and keeps the screen awake so it does not turn off while the cashier is reading it. For people who use screen readers, every receipt card has a full spoken label (store, date, total, category, pinned, and return window), icon buttons have labels, and each pie chart has a short spoken summary and a plain table with the same numbers, so the information is not only in a picture. Color is never the only signal, since the charts have labels and the category colors are repeated as text. 
The second principle is user experience design from lecture and prior courses. The first screen displays the receipt list with search and a + button. Error prevention is used as well with the Save button staying off until the store, total, and date are valid, with a plain message saying what is missing, and dates in the future cannot be picked. The "uh-oh" button is used for whenever a user has to delete a receipt, as it asks for confirmation and then offers an Undo for six seconds. It follows platform conventions with a bottom tab bar, back buttons, native date pickers, and automatic dark mode.
