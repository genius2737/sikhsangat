# Needs a person: More sections in the App structure editor (feat_admin_tree_more)

These steps need a real phone or a browser in front of a person. The code and the backend tests
(`backend/structuremore.test.js`) are done. See docs/ADMIN-TREE.md.

1. **Dashboard, by eye.** Switch on `feat_admin_tree_more` in App settings and open the Structure editor. Open More
   sections and check:
   - Each entry shows Rename, Hide and the arrows only where allowed.
   - A locked entry shows one line saying why.
   - Open goes to the right app page.
   - Manage on Sakhis and Gurus opens their lists.
   - Under Gutkas and Pothi Sahib > Amrit Keertan, a heading's **BaniDB shabads** lists the shabads read-only.
   - Undo and History work for these changes.
2. **Phone.** After a refresh, on Android and iPhone:
   - Dasam Bani, both Vaaran pages, the Bhai Nand Lal Ji and Rehitnamas pages, Sakhis, The Ten Gurus and Learn show the
     new names, leave out hidden entries and keep the new order.
   - A hidden Guru leaves the others' numbers (1 to 10) as they were.
   - With the switch off again, every screen is as before.
3. **Punjabi and Hindi.** No new words in Punjabi or Hindi were written for the app. A rename the owner types in
   Punjabi or Hindi is shown as typed. The dashboard-only section names are English only.
