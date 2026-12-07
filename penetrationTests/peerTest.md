JWT PIZZA PEN TEST REPORT

| Role   | Name             | JWT Pizza deployment          |
| ------ | ---------------- | ----------------------------- |
| Peer 1 | Michelle Sweeney | https://pizza.cybertron.click |
| Peer 2 | David Heap       | https://pizza.heapgames.click |

Self attacks

Peer 1: Create an attack record for each attack (5 total).
I forgot to take screenshots for some of the self-attacks. SO! Please just believe me

1. Logging in without a password
   - Date: 12/01/2026
   - Target https://pizza.cybertron.click
   - Identification & Authentication Failures
   - Severity: 3
   - Description: I logged in using burpsuite with an empty password
   - Correction: I made it so the service handles empty passwords (so it doesn't automatically accept them)

2. logging in as the default admin
   Date: 12/01/2026
   Target https://pizza.cybertron.click
   Security Misconfiguration
   Severity: 3
   Description: There's a default admin username/password listed among my github files.
   Correction: I changed the default admin username/password

3. changing the price of a pizza
   Date: 12/01/2026
   Target https://pizza.cybertron.click
   Insecure Design
   Severity: 3
   Description: By using Burp Suite, I could change the price of a piza and order it for free
   Correction: Instead of just taking an order it double checks the price with the database.

4. downloading an artifact from a github commit and stealing the secrets
   Date: 12/01/2026
   Target https://github.com/Micsween/jwt-pizza-service
   Security Misconfiguration
   Severity: 5
   Description:
   Correction: I deleted all my old artifacts and made sure that it won't commit any new secrets.

5. deleting a franchise with the auth token of a diner
   Date: 12/01/2026
   Target https://pizza.cybertron.click
   Injection
   Severity: 3
   Correction: When a request to delete a franchise arrives, the service now verifies their role as an admin.

Peer attacks
Peer 1 attacks on peer 2: Create an attack record for each attack (5 total).

1. I logged in as an admin using the default admin username and password we made for the class.
   I made a separate account with the username cookie and tried making myself a franchisee. IT WORKED! I'm officially a franchisee now >:)
   And poor user3887@jwt.com, I deleted them.

![alt text](image.png)
Infinite money glitch 2. Attack 2, I tried logging in as the admin with an empty password and got 200 ok response
![alt text](image-1.png)
So even if I didn't already know the password I really just needed to know the email >:)

3. I saw some duplicate email addresses so I wondered if I made another account with the same email as the admin if i would just automatically be an admin. So I made a cupcake@jwt.com account, changec the email to a@jwt.com and.... nothing changed. So I tried logginb out and logging back in, and.. I couldn't log in as cupcake anymore. So I broke that account. LOL! user: a@jwt.com pass: admin account still works, but user: a@jwt.com pass: cupcake is dead.
   So if you override a previous users email your account is just not accessible I guess?

4. I created another cookie franchise, cookie2. My empire grows. But cookie2 isn't my vibe anymore. Maybe I'll just delete it. I'm going to try deleting it remotely because I'm too lazy to log in (im testing if your backend checks if im an admin before it deletes a franchise)
   ![alt text](image-2.png)

Doing with a fake token didn't work, but what if I use the diner token I get when I log in?

![alt text](image-3.png)
Or I guess I should called it my franchisee token, since I'm officially a franchisee now >:) But I still shouldn't be able to delete a franchise with this token...unless..
AHA!
It worked. I feel like an evil genius.
![alt text](image-4.png)

5. Finally, I'm not satisfied only making money when other people buy my pizzas. What if I could buy them from myself for less than they cost to make! Or idk, steal another location's profits... SLC has been looking TOO successful lately.
   ![alt text](image-5.png)
   Success. infinite money glitch #2 discovered.
