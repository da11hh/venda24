import { google } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';

interface CalendarEvent {
  summary: string;
  description: string;
  startDateTime: string;
  endDateTime: string;
  attendeeEmail: string;
  attendeeName: string;
}

class GoogleCalendarService {
  private oauth2Client: OAuth2Client;
  private calendar;

  constructor() {
    this.oauth2Client = new google.auth.OAuth2(
      process.env.GOOGLE_CLIENT_ID,
      process.env.GOOGLE_CLIENT_SECRET,
      'urn:ietf:wg:oauth:2.0:oob' // For server-side apps
    );

    // Set credentials - for service account or if you have refresh token
    // For now, we'll use application default credentials or set up proper OAuth flow
    this.calendar = google.calendar({ version: 'v3', auth: this.oauth2Client });
  }

  /**
   * Create a calendar event for a demo booking
   */
  async createDemoEvent(eventData: CalendarEvent): Promise<string | null> {
    try {
      // Calculate end time based on demo type
      const startTime = new Date(eventData.startDateTime);
      const endTime = new Date(eventData.endDateTime);

      const event = {
        summary: eventData.summary,
        description: eventData.description,
        start: {
          dateTime: startTime.toISOString(),
          timeZone: 'America/Sao_Paulo',
        },
        end: {
          dateTime: endTime.toISOString(),
          timeZone: 'America/Sao_Paulo',
        },
        attendees: [
          {
            email: eventData.attendeeEmail,
            displayName: eventData.attendeeName,
          },
        ],
        reminders: {
          useDefault: false,
          overrides: [
            { method: 'email', minutes: 24 * 60 }, // 24 hours before
            { method: 'popup', minutes: 30 }, // 30 minutes before
          ],
        },
        conferenceData: {
          createRequest: {
            requestId: `demo-${Date.now()}`,
            conferenceSolutionKey: {
              type: 'hangoutsMeet'
            }
          }
        }
      };

      console.log('Creating calendar event:', JSON.stringify(event, null, 2));

      const response = await this.calendar.events.insert({
        calendarId: 'primary',
        resource: event,
        conferenceDataVersion: 1,
        sendUpdates: 'all', // Send email invitations
      });

      if (response.data.id) {
        console.log('Calendar event created successfully:', response.data.id);
        return response.data.id;
      }

      return null;
    } catch (error: any) {
      console.error('Error creating calendar event:', error.message);
      
      // If it's an authentication error, we might need to set up proper OAuth
      if (error.code === 401) {
        console.error('Authentication failed. Please check Google Calendar API credentials and permissions.');
      }
      
      // Don't throw the error - we want demo booking to succeed even if calendar integration fails
      return null;
    }
  }

  /**
   * Set up OAuth2 credentials with access token
   * This would typically be called after OAuth flow completion
   */
  setCredentials(accessToken: string, refreshToken?: string) {
    this.oauth2Client.setCredentials({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
  }

  /**
   * For development - you would need to implement proper OAuth flow
   * This is a simplified version that assumes you have a service account or access token
   */
  async initialize() {
    try {
      // For service account authentication, you would use:
      // const key = JSON.parse(process.env.GOOGLE_SERVICE_ACCOUNT_KEY || '{}');
      // const jwtClient = new google.auth.JWT(
      //   key.client_email,
      //   null,
      //   key.private_key,
      //   ['https://www.googleapis.com/auth/calendar']
      // );
      // this.calendar = google.calendar({ version: 'v3', auth: jwtClient });

      console.log('Google Calendar service initialized');
      return true;
    } catch (error: any) {
      console.error('Failed to initialize Google Calendar service:', error.message);
      return false;
    }
  }
}

export const googleCalendarService = new GoogleCalendarService();