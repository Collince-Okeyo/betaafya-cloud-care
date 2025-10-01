
# M-Pesa Issues and Solutions

The M-Pesa payments are failing because the phone number formatting or the API calls may be incorrect. Here are some common issues and solutions to implement:

1. **Phone Number Formatting**:
   - Make sure the phone number is in the format required by M-Pesa (format: 254XXXXXXXXX without the + prefix)
   - Remove any spaces, dashes, or special characters from the phone number

2. **API Connection**:
   - Ensure the Supabase Edge Function has proper API keys set up
   - Check that the server can reach the M-Pesa endpoints (no network blocks)

3. **Environment Variables**:
   - Verify all required environment variables are set correctly
   - Check the MPESA_CONSUMER_KEY and MPESA_CONSUMER_SECRET values

4. **Account Status**:
   - For development, ensure you're using the M-Pesa Sandbox environment correctly
   - For production, make sure your account is active and has sufficient balance

5. **Server Logs**:
   - Check the Supabase Edge Function logs for any specific errors
   - Look for any response codes from the M-Pesa API itself

If you're using the Sandbox environment, note that real STK push notifications won't be sent to phones. In the Sandbox environment, you can test by using the test credentials and checking the response from the API.

For production, make sure your shortcode is correctly set up with Safaricom and that you have the right credentials.
