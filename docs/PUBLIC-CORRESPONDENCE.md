# Public Correspondence Boundary

## Public addresses

- Composition: `1hp.xenograph@proton.me`
- Destination: `Xenograph.1hp@proton.me`

The static CMG interface opens the visitor's email application for Address A. It does not authenticate a mailbox, relay messages, or publish received bodies.

## Publication policy

After successful receipt at Address B, a message body may be publicly displayed. The public record should contain:

- Temporary hot-seat handle
- Subject
- Message body
- Chronological receipt position
- Delivery or publication status

Email addresses and sensitive personal fields must be omitted or redacted before publication. No raw IP address or identity inference is collected by the static page.

## Required backend

A secure backend must provide:

1. Authenticated receipt or forwarding from Address B.
2. Rate limits and spam controls.
3. Content validation and redaction.
4. Removal and retention controls.
5. A latest-five public-feed endpoint.
6. Delivery and publication status records.
7. Optional Telegram relay credentials kept exclusively on the backend.

## Front-end contract

The backend may expose `GET /api/correspondence/latest` returning the latest five approved-publication records:

```json
{
  "messages": [
    {
      "id": "CMG-RECEIPT-ID",
      "handle": "temporary handle",
      "subject": "subject",
      "body": "public body",
      "received_at": "ISO-8601 timestamp",
      "status": "received"
    }
  ]
}
```
