import styles from './Privacy.module.scss';

export function Privacy() {
    return (
        <main className={styles.privacy}>
            <h1>Privacy</h1>
            <p>You can use Serverscope without an account. There are no ads and no visitor tracking on the site.</p>

            <h2>What we store</h2>
            <p>If you sign up, we keep:</p>
            <ul>
                <li>your email address, to log you in and to send the links you ask for;</li>
                <li>your password, only as a hash: nobody can read it, and neither can we;</li>
                <li>when you signed up and when you confirmed your email;</li>
                <li>hashes of your login sessions and of the links from our letters, to check them;</li>
                <li>the servers you add to favorites and when you added them.</li>
            </ul>
            <p>We send letters only about your account, never newsletters.</p>

            <h2>Cookies</h2>
            <p>One cookie, <code>session</code>, and only after you log in. It keeps you logged in for 30 days after your last visit, and logging out removes it.</p>

            <h2>IP addresses</h2>
            <p>We use your IP address to limit the number of requests. Like most websites, our server also writes it to its logs, to find faults and abuse.</p>

            <h2>Who else handles the data</h2>
            <ul>
                <li><a href="https://www.cloudflare.com/privacypolicy/" target="_blank" rel="noreferrer">Cloudflare</a> passes the traffic between you and the site;</li>
                <li><a href="https://resend.com/legal/privacy-policy" target="_blank" rel="noreferrer">Resend</a> delivers our letters, so it gets your email address;</li>
                <li><a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">Google Fonts</a> serves the font, so it sees your IP address.</li>
            </ul>
            <p>We do not sell your data.</p>

            <h2>How to delete it</h2>
            <p>Log in, open Account and choose Delete account: the account and its data are deleted from the site at once. Backups that already hold them are kept for up to 6 months.</p>
            <p>An account with an email that was never confirmed is deleted after 7 days, when the next visitor signs up.</p>

            <h2>Contact</h2>
            <p>Questions and requests: <a href="mailto:contact@serverscope.org">contact@serverscope.org</a></p>
        </main>
    );
}
