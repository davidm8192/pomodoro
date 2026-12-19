/** Shows text in the browser tab, so the timer can be read from another tab. */
export function setPageTitle(title: string) {
  if (document.title !== title) document.title = title;
}
