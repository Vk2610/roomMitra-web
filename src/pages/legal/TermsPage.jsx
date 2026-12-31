import React from 'react';
import { LegalPageLayout } from '../../components/legal/LegalPageLayout';
import { useAppState } from '../../store/AppStateContext';

export function TermsPage() {
  const { navigateTo } = useAppState();

  const sections = [
    {
      id: 'eligibility',
      title: 'Eligibility',
      content: (
        <>
          <p>
            RoomMitra (<strong>roommitra.co.in</strong>) is operated by{' '}
            <strong>[LEGAL ENTITY NAME]</strong>, located at <strong>[ADDRESS]</strong>. By
            creating an account or using RoomMitra, you agree to these Terms of Use (&ldquo;Terms&rdquo;)
            and confirm that:
          </p>
          <ul>
            <li>You are at least <strong>18 years of age</strong>.</li>
            <li>You are legally able to enter into a binding agreement under Indian law.</li>
            <li>
              You will use RoomMitra only for lawful purposes and in line with these Terms and our{' '}
              <button
                type="button"
                onClick={() => navigateTo('privacy')}
                className="rm-legal-inline-link"
              >
                Privacy Policy
              </button>
              .
            </li>
          </ul>
        </>
      ),
    },
    {
      id: 'accounts',
      title: 'Your account and sign-in',
      content: (
        <>
          <p>
            RoomMitra uses a single role-free account across web and mobile. From one account, you
            can search for stays or messes, post a room listing as an Owner or Tenant, or post a
            mess/tiffin listing.
          </p>
          <ul>
            <li>
              You must provide accurate information when registering (name, email address, and an
              Indian mobile number) and keep it updated.
            </li>
            <li>
              You are responsible for keeping your password secure and for all activity that takes
              place through your account.
            </li>
            <li>
              Email verification (and phone verification, where enabled) may be required to unlock
              certain features.
            </li>
            <li>
              <strong>Google Sign-In:</strong> Continuing with Google can also create a new
              RoomMitra account if one does not already exist for your Google email address. You
              must only use Google Sign-In if you are 18 or older and agree to these Terms and the
              Privacy Policy.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: 'platform-role',
      title: 'RoomMitra is a platform — not an owner, tenant, or broker',
      content: (
        <>
          <p>
            RoomMitra is an online discovery and communication platform connecting people who are
            looking for rooms, flats, PGs, hostels, or mess/tiffin services with people who post
            them.
          </p>
          <ul>
            <li>
              RoomMitra does <strong>not</strong> own, lease, manage, inspect, occupy, or operate
              any property or mess service listed on the platform.
            </li>
            <li>
              RoomMitra is <strong>not</strong> a real estate broker, agent, landlord, tenant,
              caterer, or payment intermediary, and is <strong>not</strong> a party to any rental
              agreement, leave-and-license contract, deposit receipt, brokerage arrangement, or
              meal subscription between users.
            </li>
            <li>
              Any decision to visit, move in, subscribe to a mess, or pay money is strictly between
              you and the other user.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: 'listing-accuracy',
      title: 'Listing accuracy and lister responsibilities',
      content: (
        <>
          <p>
            If you post a room, flat, PG, hostel, or mess/tiffin listing on RoomMitra, you agree
            that:
          </p>
          <ul>
            <li>
              All details—including rent, per-head or total unit pricing, security deposit,
              brokerage, maintenance, other charges, occupancy, vacancy, availability date, timings,
              diet type, and rules—are truthful, complete, and kept up to date.
            </li>
            <li>
              You have the legal right or permission to list the property or mess, and to upload
              any photos or documents you submit.
            </li>
            <li>
              Your per-post selection (Owner or Tenant for room posts, or Mess Owner confirmation
              for mess posts) is honest and accurate.
            </li>
            <li>
              If a room fills up or a mess stops operating, you will promptly update the vacancy or
              remove the listing.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: 'verified-meaning',
      title: 'What "Verified" does and does not mean',
      content: (
        <>
          <p>
            Certain badges or labels may appear on RoomMitra, such as owner/electricity-bill
            verification status, email/phone verification, or verified-stay/visit tags on reviews.
          </p>
          <div className="rm-legal-callout is-warn">
            <strong>What it means:</strong> Depending on the label, it indicates that a specific
            check was completed or submitted—for example, that an owner submitted an electricity
            bill through the private verification upload flow, that an account&rsquo;s email or
            phone passed OTP verification, or that a reviewer completed a tracked room visit.
          </div>
          <p>
            <strong>What it does NOT mean:</strong> A &ldquo;Verified&rdquo; label is{' '}
            <strong>not</strong> a legal title check, police verification, structural or fire
            safety inspection, food hygiene certification, background check, or guarantee that a
            listing is authentic, available, safe, or accurately priced. You must always inspect
            the property or mess, verify identity/ownership documents, and satisfy yourself before
            moving in or paying any money.
          </p>
        </>
      ),
    },
    {
      id: 'prohibited-conduct',
      title: 'Prohibited conduct',
      content: (
        <>
          <p>You agree not to:</p>
          <ul>
            <li>Post fake, duplicate, misleading, bait-and-switch, or unavailable listings.</li>
            <li>Impersonate another person, owner, tenant, or mess operator.</li>
            <li>
              Upload forged documents, someone else&rsquo;s electricity bill, or photos you do not
              have permission to share.
            </li>
            <li>
              Harass, threaten, spam, defraud, or abuse other users through Inbox chat, phone
              calls, visits, or reviews.
            </li>
            <li>
              Post unlawful, defamatory, hateful, obscene, or discriminatory content, or promote
              illegal activities.
            </li>
            <li>
              Scrape, copy, reverse-engineer, overload, or attempt to bypass authentication,
              rate limits, or security controls on RoomMitra.
            </li>
            <li>
              Submit false or malicious reports, or try to manipulate ratings (for example,
              creating fake accounts to review your own or a competitor&rsquo;s listing).
            </li>
          </ul>
        </>
      ),
    },
    {
      id: 'user-content',
      title: 'User content and license',
      content: (
        <>
          <p>
            You retain ownership of the text, photos, reviews, and messages you submit to
            RoomMitra (&ldquo;User Content&rdquo;).
          </p>
          <p>
            By uploading or posting <strong>public</strong> User Content (such as listing details,
            room/mess photos, profile avatars, and reviews), you grant{' '}
            <strong>[LEGAL ENTITY NAME]</strong> a non-exclusive, worldwide, royalty-free license
            to host, store, compress, resize, format, reproduce, and display that content as needed
            to operate and promote RoomMitra.
          </p>
          <p>
            This public display license does <strong>not</strong> apply to private owner
            electricity bills uploaded for verification; those documents are handled as described
            in our Privacy Policy.
          </p>
        </>
      ),
    },
    {
      id: 'reviews-reports',
      title: 'Reviews and content reports',
      content: (
        <>
          <ul>
            <li>
              You may submit a 1–5 star review, tags, and optional note for a room or mess listing
              you are not the owner/poster of (self-reviews are not allowed).
            </li>
            <li>
              Reviews must be honest, based on your genuine experience, and free from personal
              attacks, contact details, or abusive language.
            </li>
            <li>
              If you delete your account later, reviews you already posted stay on the listing
              attributed to <strong>&ldquo;Deleted User&rdquo;</strong>.
            </li>
            <li>
              Users may report a room listing, mess listing, or review for reasons such as fake
              listing, incorrect info, no longer available, misleading content, or abusive review.
              Reporting helps our moderation review process, though submitting a report does not
              guarantee automatic removal or a specific outcome.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: 'visits-payments',
      title: 'Visits and payments between users',
      content: (
        <>
          <p>
            RoomMitra lets users request and respond to visit slots, chat in real time, and confirm
            move-in outcomes so vacancy counts stay accurate.
          </p>
          <ul>
            <li>
              RoomMitra does <strong>not</strong> collect, hold in escrow, verify, or process rent,
              token amounts, security deposits, brokerage fees, or monthly mess payments between
              users.
            </li>
            <li>
              Always visit the property or mess in person (ideally during daylight or with someone
              you trust), confirm the identity of the person you are paying, read any written
              agreement carefully, and obtain proper receipts before paying money.
            </li>
            <li>
              RoomMitra is not responsible for refunds, non-payment, deposit disputes, cancellations,
              or disagreements between owners, tenants, visitors, or mess operators.
            </li>
          </ul>
        </>
      ),
    },
    {
      id: 'suspension',
      title: 'Account deletion, content removal, and suspension',
      content: (
        <>
          <p>
            You may stop using RoomMitra and delete your account at any time through{' '}
            <strong>Profile &rarr; Delete My Account</strong>.
          </p>
          <p>
            <strong>[LEGAL ENTITY NAME]</strong> may edit, hide, suspend, or remove any listing,
            review, or other content—or suspend or restrict your account—if we reasonably believe
            you have violated these Terms, submitted misleading or fraudulent information, posed a
            safety or abuse risk, or if we are required to act under applicable law or a valid
            legal order.
          </p>
        </>
      ),
    },
    {
      id: 'disclaimers',
      title: 'Disclaimers',
      content: (
        <p>
          RoomMitra is provided on an <strong>&ldquo;as is&rdquo;</strong> and{' '}
          <strong>&ldquo;as available&rdquo;</strong> basis without warranties of any kind, whether
          express or implied. We do not guarantee that the platform will always be uninterrupted,
          error-free, or free of harmful components, or that any listing, pricing detail, photo,
          review, mess menu, or user claim is accurate, complete, safe, or suitable for your needs.
        </p>
      ),
    },
    {
      id: 'liability',
      title: 'Limitation of liability',
      content: (
        <p>
          To the fullest extent permitted by applicable Indian law,{' '}
          <strong>[LEGAL ENTITY NAME]</strong>, its founders, employees, and affiliates will not be
          liable for any indirect, incidental, special, or consequential losses, loss of money or
          deposits, personal injury, property damage, food-related illness, or disputes arising
          from your interactions with other users, properties, or mess services discovered through
          RoomMitra. Any maximum aggregate liability cap, if applicable under your agreement, is:{' '}
          <strong>[LIABILITY CAP / TO BE CONFIRMED BY COUNSEL]</strong>. Nothing in these Terms
          limits any liability that cannot be limited under applicable law.
        </p>
      ),
    },
    {
      id: 'governing-law',
      title: 'Governing law and disputes',
      content: (
        <p>
          These Terms are governed by the laws of India. Subject to any mandatory statutory rights
          or forums available to you under Indian law, any disputes arising out of or relating to
          these Terms or your use of RoomMitra will be subject to the exclusive jurisdiction of the
          courts at <strong>[JURISDICTION]</strong>.
        </p>
      ),
    },
    {
      id: 'changes',
      title: 'Changes to these Terms',
      content: (
        <p>
          We may revise these Terms from time to time to reflect changes in our product, policies,
          or applicable law. The updated date and version are displayed at the top of this page.
          Where changes are significant, we will provide notice via{' '}
          <strong>[NOTIFICATION METHOD, e.g., email or in-app notice]</strong>. Your continued use
          of RoomMitra after the effective date of updated Terms means you accept them.
        </p>
      ),
    },
    {
      id: 'contact',
      title: 'Contact and grievances',
      content: (
        <>
          <p>
            For questions, notices, or grievances regarding these Terms or content on RoomMitra,
            please reach out to:
          </p>
          <div className="rm-legal-contact-card">
            <p>
              <strong>Legal Entity:</strong> [LEGAL ENTITY NAME]
            </p>
            <p>
              <strong>Address:</strong> [ADDRESS]
            </p>
            <p>
              <strong>Support Email:</strong> [SUPPORT EMAIL]
            </p>
            <p>
              <strong>Grievance Officer:</strong> [GRIEVANCE OFFICER NAME]
            </p>
            <p>
              <strong>Grievance Email:</strong> [GRIEVANCE EMAIL]
            </p>
            <p>
              <strong>Response Timeline:</strong> [RESPONSE TIMELINE]
            </p>
          </div>
          <p>
            Please also review our{' '}
            <button
              type="button"
              onClick={() => navigateTo('privacy')}
              className="rm-legal-inline-link"
            >
              Privacy Policy
            </button>{' '}
            to understand how your personal data is handled.
          </p>
        </>
      ),
    },
  ];

  return (
    <LegalPageLayout
      kicker="Legal · Terms"
      title="Terms of Use"
      lastUpdated="[EFFECTIVE DATE]"
      version="[POLICY VERSION]"
      lead="The plain-English rules for using RoomMitra to discover or list rooms, flats, PGs, hostels, and daily mess/tiffin services."
      notice="Draft notice: Bracketed fields such as [LEGAL ENTITY NAME], [ADDRESS], [JURISDICTION], [GRIEVANCE EMAIL], and [EFFECTIVE DATE] must be completed and reviewed by qualified legal counsel before public launch."
      sections={sections}
      crossLinkLabel="Read Privacy Policy"
      crossLinkScreen="privacy"
    />
  );
}
