// The dashboard menu is in groups that open and close (job 71). A browser test that clicks a menu item opens the groups
// first, the way a person opens the group they want; this wraps click, isVisible and waitForSelector for menu items.
export function openMenuOnUse(page) {
  const open = () => page.evaluate(() => document.querySelectorAll('details.grp').forEach((d) => { d.open = true; })).catch(() => {});
  const isMenu = (sel) => typeof sel === 'string' && /#nav[A-Z]|#navList|(^|\s)nav\s/.test(sel);
  for (const name of ['click', 'isVisible', 'waitForSelector']) {
    const original = page[name].bind(page);
    page[name] = async (sel, ...rest) => { if (isMenu(sel)) await open(); return original(sel, ...rest); };
  }
  return page;
}
