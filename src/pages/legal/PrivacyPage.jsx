import React from 'react';
import { LegalPageLayout } from '../../components/legal/LegalPageLayout';
import { useAppState } from '../../store/AppStateContext';

const DATA_CATEGORIES = [
  {
    category: 'Account details',
    what: 'Full name, email address, Indian mobile number (+91), password submitted for login or registration, and email/phone verification status.',
    purpose: 'Create and manage your RoomMitra account, authenticate you, send verification or password-reset OTPs, and enable listing contact.',
  },
  {
    category: 'Google sign-in',
    what: 'Google ID token and basic account details returned by Google when you choose Continue or Sign up with Google.',
    purpose: 'Authenticate you or create a new RoomMitra account without setting a separate RoomMitra password.',
  },
  {
    category: 'Profile & listing photos',
    what: 'Profile avatar (1 image), room listing photos (1–4 images), and mess/meal photos (1–4 images), up to 5 MB each (JPEG, PNG, or WebP).',
    purpose: 'Display your profile picture and showcase rooms, flats, PGs, hostels, or mess/tiffin listings to other users.',
  },
  {
    category: 'Location data',
    what: 'Browser GPS coordinates (only when you choose to detect your location), searched city/locality and coordinates, approximate map pin coordinates, and the exact address entered for a room listing.',
    purpose: 'Show nearby rooms and messes on feeds and maps, calculate distance, and reveal a room’s exact address to signed-in users.',
  },
  {
    category: 'Owner electricity bills',
    what: 'A single PDF, JPEG, or PNG utility bill (up to 5 MB), uploaded only if you choose "Owner" when posting a room listing.',
    purpose: 'Privately verify that you are the owner of the room listing before or after publishing. Not required for Tenant room posts or Mess posts.',
  },
  {
    category: 'Chat messages & inquiries',
    what: 'Messages you send in Inbox, read status, conversation links, message identifiers, and system cards generated for visit updates.',
    purpose: 'Deliver real-time conversations between prospective tenants/visitors and listers, and show unread counts and read receipts.',
  },
  {
    category: 'Visits & move-in outcomes',
    what: 'Requested visit date, time slot, visit status (accepted, declined, cancelled, or completed), and 12-hour vacancy follow-up confirmations.',
    purpose: 'Coordinate property visits, send visit alerts, and help listers keep room vacancy up to date.',
  },
  {
    category: 'Reviews & ratings',
    what: 'Star ratings (1–5), feedback tags, written review notes, target room or mess ID, and whether the review relates to a verified room visit.',
    purpose: 'Help other users evaluate rooms and mess services based on community feedback.',
  },
  {
    category: 'Reports',
    what: 'Target type (room listing, mess listing, or review), reason selected, and optional details you submit when flagging content.',
    purpose: 'Review suspected fake listings, incorrect information, unavailable rooms, misleading claims, or abusive reviews.',
  },
  {
    category: 'Saved listings & preferences',
    what: 'Rooms you save to your Wishlist and your notification toggle settings (inquiry alerts, listing change alerts, and new listing alerts).',
    purpose: 'Keep your saved listings accessible across sessions and respect the alert categories you want to receive.',
  },
];

const LOCAL_STORAGE_ITEMS = [
  {
    key: 'roommitra_access_token',
    purpose: 'Stores your active session access token (JWT) so API requests and live chat know you are signed in.',
  },
  {
    key: 'roommitra_refresh_token',
    purpose: 'Stores your session refresh token in browser storage to maintain your signed-in session.',
  },
  {
    key: 'roommitra_user',
    purpose: 'Caches your basic profile object (name, email, phone, avatar URL, and verification flags) for quick page rendering.',
  },
  {
    key: 'roommitra_active_location_v1',
    purpose: 'Remembers your last selected or detected location (label, locality, city, district, coordinates, mode, and scope) so your feed stays relevant on reload.',
  },
];

const THIRD_PARTY_SERVICES = [
  {
    service: 'Google Identity Services (Google OAuth)',
    role: 'Optional Sign in / Sign up with Google button.',
    data: 'When you interact with the Google button, Google handles authentication and sends an ID token to RoomMitra.',
  },
  {
    service: 'Amazon Web Services (AWS S3 & CloudFront)',
    role: 'Hosting and delivery of public room photos, mess photos, and profile avatars, plus private storage for owner verification electricity bills.',
    data: 'Publicly displayed image files uploaded to RoomMitra (served via AWS S3 / CloudFront). Verification electricity bills are stored privately and accessed only via short-lived signed URLs.',
  },
  {
    service: 'OpenFreeMap & OpenStreetMap',
    role: 'Interactive map tiles and styles for viewing approximate listing locations.',
    data: 'Standard map tile requests made by your browser (which may include your IP address and map viewport area).',
  },
  {
    service: 'Google Fonts',
    role: 'Loads the Inter font used across the website.',
    data: 'Standard font stylesheet requests made by your browser to fonts.googleapis.com and fonts.gstatic.com.',
  },
  {
    service: 'Geocoding / Place Search ([GEOCODING PROVIDER])',
    role: 'Address suggestions and reverse geocoding when searching locations or using GPS (called via the RoomMitra backend).',
    data: 'Search query text or coordinates forwarded by the backend to resolve place names.',
  },
  {
    service: 'Email Delivery ([EMAIL PROVIDER])',
    role: 'Sends welcome emails, email verification OTPs, and password reset OTPs.',
    data: 'Your email address, display name, and transactional email content.',
  },
  {
    service: 'SMS / Phone OTP Provider ([SMS/OTP PROVIDER])',
    role: 'If enabled in production for mobile number verification.',
    data: 'Your Indian mobile number (+91) and one-time verification code.',
  },
  {
    service: 'Cloud Hosting & Database ([HOSTING PROVIDERS])',
    role: 'Hosts the RoomMitra website, backend API, WebSocket service, database, and private verification storage in [SERVER HOSTING REGION].',
    data: 'All data processed by the platform to deliver the service.',
  },
];

export function PrivacyPage() {
  const { navigateTo } = useAppState();

  const sections = [
    {
      id: 'who-we-are',
      title: 'Who we are and what this policy covers',
      content: (
        <>
          <p>
            RoomMitra (<strong>roommitra.co.in</strong>) is operated by{' '}
            <strong>[LEGAL ENTITY NAME]</strong>, located at <strong>[ADDRESS]</strong>{' '}
            (&ldquo;RoomMitra&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo;). This Privacy Policy
            explains in plain English what personal data we collect, why we use it, who can see
            it, and the rights you have under India&rsquo;s{' '}
            <strong>Digital Personal Data Protection Act, 2023 (DPDP Act)</strong> and the{' '}
            <strong>Digital Personal Data Protection Rules, 2025 (DPDP Rules)</strong>.
          </p>
          <p>
            For the purposes of the DPDP Act, <strong>[LEGAL ENTITY NAME]</strong> acts as the{' '}
            <strong>Data Fiduciary</strong> for personal data processed through the RoomMitra
            website and connected RoomMitra services.
          </p>
        </>
      ),
    },
    {
      id: 'data-we-collect',
      title: 'Personal data we collect and why',
      content: (
        <>
          <p>
            We only collect the information needed for the features you actually use on RoomMitra.
            You can browse public room and mess listings without creating an account. When you sign
            up, post a listing, message someone, schedule a visit, leave a review, or report
            content, we process the following categories of personal data:
          </p>
          <div className="rm-legal-table-wrap">
            <table className="rm-legal-table">
              <thead>
                <tr>
                  <th scope="col">Category</th>
                  <th scope="col">What we collect</th>
                  <th scope="col">Purpose</th>
                </tr>
              </thead>
              <tbody>
                {DATA_CATEGORIES.map((row) => (
                  <tr key={row.category}>
                    <td>
                      <strong>{row.category}</strong>
                    </td>
                    <td>{row.what}</td>
                    <td>{row.purpose}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="rm-legal-muted">
            Note: We do not ask you to pick a permanent account role at sign-up. You can browse as
            a seeker, list a room as an Owner or Tenant per post, or list a mess/tiffin service
            from the same account.
          </p>
        </>
      ),
    },
    {
      id: 'visibility',
      title: 'Who can see your phone number, exact address, and documents',
      content: (
        <>
          <p>
            Because RoomMitra helps people connect directly about rooms and mess services, some
            details you provide are shown to other users:
          </p>
          <ul>
            <li>
              <strong>Publicly visible (even without logging in):</strong> Listing titles, property
              type, locality and city, approximate map coordinates, rent/deposit/brokerage or mess
              rates, amenities, timings, meal details, uploaded room/mess photos, ratings, and
              reviews.
            </li>
            <li>
              <strong>Visible to signed-in users:</strong> Per our backend API design, a room
              listing&rsquo;s <strong>exact street address</strong> and the lister&rsquo;s or
              mess&rsquo;s <strong>contact phone number</strong> are hidden from logged-out
              visitors and revealed only when a user is signed in.
            </li>
            <li>
              <strong>Visible to conversation participants:</strong> Inbox chat messages, read
              receipts, and visit request details are visible to the two users in that
              conversation.
            </li>
            <li>
              <strong>Private owner verification documents:</strong> Electricity bills uploaded
              during Owner room listing creation are linked using a single-use verification token
              and are intended to be stored privately. They are <strong>not</strong> displayed on
              public listing pages or shared via public image URLs. Exact reviewer access controls
              and private storage configuration: <strong>[INTERNAL BILL ACCESS &amp; STORAGE
              CONFIRMATION]</strong>.
            </li>
          </ul>
          <div className="rm-legal-callout is-warn">
            Please avoid pasting sensitive personal documents (such as Aadhaar, PAN, bank account
            numbers, or private bills) into public listing descriptions, reviews, photos, or
            unsolicited chat messages.
          </div>
        </>
      ),
    },
    {
      id: 'third-party-services',
      title: 'Third-party services we use',
      content: (
        <>
          <p>
            RoomMitra relies on external infrastructure and service providers to run parts of the
            website and backend:
          </p>
          <div className="rm-legal-table-wrap">
            <table className="rm-legal-table">
              <thead>
                <tr>
                  <th scope="col">Service</th>
                  <th scope="col">Role</th>
                  <th scope="col">Data involved</th>
                </tr>
              </thead>
              <tbody>
                {THIRD_PARTY_SERVICES.map((item) => (
                  <tr key={item.service}>
                    <td>
                      <strong>{item.service}</strong>
                    </td>
                    <td>{item.role}</td>
                    <td>{item.data}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            When you visit external websites linked by users or open third-party map/login flows,
            those providers&rsquo; own privacy policies apply. We do not sell your personal data.
          </p>
        </>
      ),
    },
    {
      id: 'browser-storage',
      title: 'Browser localStorage and tab sync',
      content: (
        <>
          <p>
            The RoomMitra web app does <strong>not</strong> currently include third-party
            advertising pixels or analytics tracking scripts in its source code. It does use your
            browser&rsquo;s <code>localStorage</code> so the app keeps working smoothly when you
            refresh the page:
          </p>
          <div className="rm-legal-table-wrap">
            <table className="rm-legal-table">
              <thead>
                <tr>
                  <th scope="col">localStorage key</th>
                  <th scope="col">Why it is stored</th>
                </tr>
              </thead>
              <tbody>
                {LOCAL_STORAGE_ITEMS.map((item) => (
                  <tr key={item.key}>
                    <td>
                      <code>{item.key}</code>
                    </td>
                    <td>{item.purpose}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            We also use two browser <code>BroadcastChannel</code> channels (
            <code>roommitra_auth_sync</code> and <code>roommitra_ws_dedup</code>) strictly inside
            your browser to keep sign-in/sign-out state synchronized across tabs and prevent
            duplicate real-time notification popups.
          </p>
          <p>
            Signing out clears your auth tokens and cached user profile from{' '}
            <code>localStorage</code>. You can also clear site data at any time through your
            browser settings.
          </p>
        </>
      ),
    },
    {
      id: 'retention',
      title: 'How long we keep your data',
      content: (
        <>
          <p>
            We keep personal data only for as long as needed to provide the service, resolve
            disputes, meet legal requirements, or until you delete your account. Our specific
            retention windows are:
          </p>
          <ul>
            <li>
              <strong>Account &amp; profile details:</strong> [RETENTION PERIOD] (generally while
              your account remains active, or until you request erasure).
            </li>
            <li>
              <strong>Owner electricity bills:</strong> [BILL RETENTION PERIOD]. Per our backend
              upload contract, unused upload tokens expire after 24 hours; retention of submitted
              verification bills must be confirmed before launch.
            </li>
            <li>
              <strong>Listings, visits &amp; chat messages:</strong> [CHAT RETENTION PERIOD].
            </li>
            <li>
              <strong>Reviews &amp; moderation reports:</strong> [RETENTION PERIOD].
            </li>
            <li>
              <strong>Security logs &amp; backups:</strong> [AUDIT/LOG RETENTION PERIOD] for
              logs and [BACKUP RETENTION PERIOD] for encrypted or archived backups, if maintained.
            </li>
          </ul>
          <p>
            Note: In-progress sign-up form drafts are kept only in temporary memory inside the
            current browser tab so you can read our legal policies without losing what you typed;
            your password is not written to <code>localStorage</code> or{' '}
            <code>sessionStorage</code>.
          </p>
        </>
      ),
    },
    {
      id: 'account-deletion',
      title: 'Account deletion and what remains afterwards',
      content: (
        <>
          <p>
            You can permanently delete your account from <strong>Profile &rarr; Delete My
            Account</strong> (password confirmation is required, or Google re-verification for
            Google-only accounts). Under our account deletion flow:
          </p>
          <ul>
            <li>
              Your profile personal details are anonymized/scrubbed (your name is replaced with{' '}
              <strong>&ldquo;Deleted User&rdquo;</strong>, your email is replaced with an internal
              deleted placeholder, your phone number and profile picture reference are cleared, and
              your password hash is randomized).
            </li>
            <li>All room and mess listings you posted are hidden/soft-deleted from feeds and search.</li>
            <li>Any active visit requests are cancelled.</li>
            <li>Active sessions and live WebSocket connections are revoked across devices.</li>
            <li>
              You may register a fresh account using the same email address or phone number later.
            </li>
          </ul>
          <p>
            <strong>What remains after deletion:</strong> Reviews you previously wrote remain on
            the relevant room or mess listings, shown under the name{' '}
            <strong>&ldquo;Deleted User&rdquo;</strong> so listing ratings remain accurate. Any
            handling of previously uploaded media files in cloud storage (AWS S3), verification bills, chat
            history transcripts, or server logs after deletion follows:{' '}
            <strong>[MEDIA &amp; BILL DELETION BEHAVIOUR]</strong> and{' '}
            <strong>[RETENTION PERIOD]</strong>.
          </p>
        </>
      ),
    },
    {
      id: 'security',
      title: 'Security practices and limitations',
      content: (
        <>
          <p>
            We take practical steps to reduce risk, while being honest about what we can and cannot
            guarantee:
          </p>
          <ul>
            <li>
              <strong>Password &amp; session handling (backend contract):</strong> Per our backend
              API specifications, passwords are hashed with BCrypt, OTPs are checked on the server,
              and logout, password reset, or account deletion revokes active JWT sessions and live
              WebSocket connections.
            </li>
            <li>
              <strong>Upload checks (backend contract):</strong> Uploaded photos and electricity
              bills are validated for file size (5 MB max) and file signature/type, and image EXIF
              metadata is stripped server-side before public photo storage.
            </li>
            <li>
              <strong>Transport security:</strong> In production configuration, the web app is
              configured to connect over HTTPS / WSS.
            </li>
            <li>
              <strong>Important limitation of browser storage:</strong> On the web app, your access
              and refresh tokens are currently stored in browser <code>localStorage</code>. Any
              script running in the same browser origin could potentially read them. Please avoid
              signing in on untrusted shared devices and log out when finished.
            </li>
          </ul>
          <p>
            No online platform can guarantee 100% security. If a personal data breach affects you,
            we will notify affected users and the Data Protection Board of India in accordance with
            the DPDP Act, 2023 and DPDP Rules, 2025.
          </p>
        </>
      ),
    },
    {
      id: 'children',
      title: 'Children and minimum age',
      content: (
        <p>
          RoomMitra is strictly for individuals who are <strong>18 years of age or older</strong>.
          We do not knowingly collect personal data from children under 18. If you are a parent,
          guardian, or user who believes a person under 18 has created an account or provided
          personal data on RoomMitra, please email us at <strong>[GRIEVANCE EMAIL]</strong> so we
          can review and remove the account and associated data.
        </p>
      ),
    },
    {
      id: 'your-rights',
      title: 'Your rights and how to withdraw consent',
      content: (
        <>
          <p>
            Under India&rsquo;s DPDP Act, 2023 (and subject to applicable law), you have the right
            to:
          </p>
          <ul>
            <li>
              <strong>Access information</strong> about the personal data we hold about you and a
              summary of how we process it.
            </li>
            <li>
              <strong>Correct, complete, or update</strong> inaccurate or outdated personal data.
              You can edit your profile and listings directly in the app, or write to us if you
              need help.
            </li>
            <li>
              <strong>Erase your personal data</strong> using the self-service{' '}
              <strong>Delete My Account</strong> option in your Profile, or by contacting{' '}
              <strong>[GRIEVANCE EMAIL]</strong>.
            </li>
            <li>
              <strong>Withdraw consent</strong> where processing is based on your consent. For
              example, you can turn off browser location permission in your device/browser settings,
              switch off optional alerts in Notification Preferences, or delete your account.
              Withdrawing consent does not affect processing already done lawfully before
              withdrawal, and some features (like nearby GPS discovery or posting a room) may stop
              working without the required data.
            </li>
            <li>
              <strong>Nominate another person</strong> to exercise your rights in the event of
              death or incapacity, by emailing <strong>[GRIEVANCE EMAIL]</strong>.
            </li>
            <li>
              <strong>Seek grievance redressal</strong> if you have any concern about how your
              personal data is handled.
            </li>
          </ul>
          <p>
            To submit a data request, email <strong>[GRIEVANCE EMAIL]</strong> from your registered
            email address so we can verify your identity. We aim to respond within{' '}
            <strong>[RESPONSE TIMELINE]</strong>.
          </p>
        </>
      ),
    },
    {
      id: 'changes',
      title: 'Changes to this Privacy Policy',
      content: (
        <p>
          We may update this Privacy Policy as RoomMitra adds features or legal requirements
          change. The updated date and version at the top of this page will always show the latest
          version. For significant changes, we will notify users through{' '}
          <strong>[NOTIFICATION METHOD, e.g., email or in-app notice]</strong>.
        </p>
      ),
    },
    {
      id: 'grievance',
      title: 'Grievance officer & Data Protection Board of India',
      content: (
        <>
          <p>
            If you have questions, requests, or complaints about your privacy or this policy,
            please contact our Grievance Officer:
          </p>
          <div className="rm-legal-contact-card">
            <p>
              <strong>Grievance Officer:</strong> [GRIEVANCE OFFICER NAME]
            </p>
            <p>
              <strong>Legal Entity:</strong> [LEGAL ENTITY NAME]
            </p>
            <p>
              <strong>Address:</strong> [ADDRESS]
            </p>
            <p>
              <strong>Grievance Email:</strong> [GRIEVANCE EMAIL]
            </p>
            <p>
              <strong>General Support:</strong> [SUPPORT EMAIL]
            </p>
            <p>
              <strong>Expected Response Time:</strong> [RESPONSE TIMELINE]
            </p>
          </div>
          <p>
            If you are not satisfied with how we address your grievance, or if we do not resolve it
            within the timeframe prescribed by law, you have the right to file a complaint with the{' '}
            <strong>Data Protection Board of India</strong> under the DPDP Act, 2023 and DPDP Rules,
            2025.
          </p>
          <p>
            You can also read our{' '}
            <button
              type="button"
              onClick={() => navigateTo('terms')}
              className="rm-legal-inline-link"
            >
              Terms of Use
            </button>{' '}
            for the rules that govern your use of RoomMitra.
          </p>
        </>
      ),
    },
  ];

  return (
    <LegalPageLayout
      kicker="Legal · Privacy"
      title="Privacy Policy"
      lastUpdated="[EFFECTIVE DATE]"
      version="[POLICY VERSION]"
      lead="How RoomMitra collects, uses, shares, and protects your personal data—written in plain English with India’s DPDP Act, 2023 and DPDP Rules, 2025 in mind."
      notice="Draft notice: Bracketed fields such as [LEGAL ENTITY NAME], [ADDRESS], [GRIEVANCE EMAIL], [RETENTION PERIOD], and [EFFECTIVE DATE] must be filled in and reviewed by qualified legal counsel before public launch."
      sections={sections}
      crossLinkLabel="Read Terms of Use"
      crossLinkScreen="terms"
    />
  );
}
