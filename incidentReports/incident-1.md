# Incident: 2026-12-04 20-21-15

## Summary

Between 20:21:15 and 20:30:36 UTC (13:21–13:30 MST) on 2026-12-04, every pizza order sent to JWT Pizza failed. Diners got a 500 error with the message "chaos monkey" and no pizza JWT. The cause was the Pizza Factory, the outside vendor service that JWT Pizza calls to make each pizza. As part of a scheduled chaos test, the factory started rejecting all orders from JWT Pizza.

My **Pizza failures** alert in Grafana detected the problem. I was on call, and I used my **End chaos** panel on the Grafana dashboard to find the `followLinkToEndChaos` link in the factory's failure response. Opening that URL told the factory to stop rejecting orders, and orders succeeded again from 20:30:36 UTC.

The impact lasted 9 minutes 21 seconds. No support tickets were raised in relation to this incident.

## Detection

I detected the incident when my Grafana alert **Pizza failures** fired and paged me through Grafana OnCall at 20:23:23 UTC, 2 minutes 8 seconds after the first failed order. The alert fired when more than 4 orders failed in 10 minutes.

I could have lowered the detection time with a shorter window and a lower threshold. I had set the threshold high because I got false alarms while I was testing the alerts. In the future, I will use an alert that fires when 50% of orders fail over 2–3 minutes. That will lower the detection time.

## Impact

For 9 minutes 21 seconds, between 20:21:15 and 20:30:36 UTC on 2026-12-04, no order could be fulfilled.

- This incident affected 1 customer, a test account, which placed 11 orders that all failed.

No support tickets or social media posts were submitted.

## Timeline

The day before, I ran a fire drill and practiced responding quickly to an incident.

All times are UTC on 2026-12-04.

- _20:14_ and _20:19_ - Two oversized test orders (22 pizzas) were rejected, as they were every 5 minutes. These counted toward the Pizza failures alert.
- _20:20:24_ - Last successful order before the incident.
- _20:21:15_ - **First failed order.** The factory returned 500 `chaos monkey` with a `reportUrl`.
- _20:22:06_ - Second failed order.
- _20:22:57_ - Third failed order. With the two oversized test orders, more than 4 orders had failed in 10 minutes.
- _20:23:23_ - **Pizza failures alert fired**, and I was paged.
- _20:23:33_ - I acknowledged the alert in Grafana OnCall, 10 seconds after the page.
- _20:23:34_ - I opened the Grafana dashboard and checked the **Factory logs** panel. All recent factory calls returned 500, so the factory was the source of the failures, not JWT Pizza. Orders kept failing about every 50 seconds.
- _20:29:45_ - Last failed order.
- _20:29:45–20:30:36_ - I copied the `reportUrl` from the **End chaos** panel and opened it, which ended the chaos test.
- _20:30:36_ - **First successful order. Impact ended.**
- _20:34_ - The failures metric dropped back to normal. The alert resolved, and I marked it resolved in OnCall.

## Response

After the page at 20:23:23 UTC, I acknowledged the alert at 20:23:33 UTC and opened the Grafana dashboard. The dashboard showed two things at once:

1. The **Factory logs** panel showed every factory response since 20:21 as a 500. Before that, the factory had returned 550 straight 200 responses.
2. The **End chaos** panel, which shows only the `reportUrl` from factory responses, now had entries in it.

Together these showed that JWT Pizza itself was working and the factory was rejecting orders. I opened the report URL, and the next order succeeded.

There was no escalation, and nothing blocked my response. Two things I did ahead of time made it quick:

- I built the **End chaos** panel in advance. Without it, I would have had to dig the URL out of the raw JSON logs by hand.
- My fire drill had already tested the alert and the OnCall flow.

The only thing that slowed me down was how the alert was set up. Its threshold was too high and its window too long, so it waited for several failures before paging me.

## Root cause

The root cause was that JWT Pizza had no fallback when the factory failed. If a pizza order failed, my service didn't handle it. The factory's error went straight to the person who ordered the pizza.

## Resolution

I restored service by opening the `reportUrl` the factory included in its failure responses, which ended the chaos test. The first order afterward (20:30:36 UTC) succeeded. I considered the incident over once:

- orders were succeeding again in the **Pizzas** panel,
- the **Factory logs** panel showed 200 responses again,
- the alert resolved.

**How I could cut the time to mitigation in half:**

- **Alert sooner**: use the failure-rate alert described under Detection.
- **Put the link in the page itself**: Grafana can add the latest `reportUrl` to the alert notification, so I could act straight from my phone without opening the dashboard first.

## Prevention

The only earlier incident with the same root cause (the factory failing orders) was my fire drill. At that point I knew the service had no fallback for failed orders, but I didn't add one, so that I could still run the chaos test.

## Action items

All items are owned by me and tracked in this report.

1. **Update the failure alert to fire more quickly**, using a failure rate (50% of orders over 2–3 minutes) instead of a count. Due: **TODO**
2. **Include the end-chaos link in the alert message.** Due: **TODO**
3. **Add a fallback so that orders the factory can't fulfill don't show diners a raw error.** Due: **TODO**
4. **Return a 400 error for orders over 20 pizzas**, so they aren't counted as failures and my alerts don't have to account for them. Due: **TODO**
