export async function sendBookingEmail(email, eventTitle, tablesBooked) {
    console.log(`\n [BACKGROUND TASK - EMAIL] Alert sent to ${email}: Successfully reserved ${tablesBooked} table(s) for '${eventTitle}'.`);
}

export async function notifyEventUpdates(customerEmails, eventTitle) {
    console.log(`\n [BACKGROUND TASK - NOTIFICATION] Broadcast issued to ${customerEmails.length} ticket holders regarding real-time updates for event '${eventTitle}'.`);
    if (customerEmails.length > 0) {
        console.log(`   └─ Notified accounts: ${customerEmails.join(', ')}`);
    }
}