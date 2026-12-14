const clock = document.querySelector('time');
const localTime = new Intl.DateTimeFormat(tr('en-US','fr-FR'), {
  timeZone: 'Africa/Casablanca', hour: 'numeric', minute: '2-digit'
});
function updateClock() {
  clock.textContent = localTime.format(new Date());
}
updateClock();
setInterval(updateClock, 10000);

const help = document.querySelector('#help');
document.querySelector('.title a').addEventListener('click', () => {
  help.open = true;
  help.querySelector('summary').focus();
});
