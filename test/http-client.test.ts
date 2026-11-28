import { test, describe, type TestContext } from 'node:test';
import assert from 'node:assert';
import { AxiosError, type InternalAxiosRequestConfig } from 'axios';
import TempMail, { TEMP_MAIL_DOMAINS } from '../src/index';

/** Makes the client's own axios instance fail with an HTTP 500, without touching the network. */
function failRequests(tempMail: TempMail) {
    const axiosInstance = (tempMail as any).httpClient.axiosInstance;
    axiosInstance.defaults.adapter = async (config: InternalAxiosRequestConfig) => {
        const response = { status: 500, statusText: 'Internal Server Error', data: '', headers: {}, config };
        throw new AxiosError('Request failed with status code 500', 'ERR_BAD_RESPONSE', config, null, response);
    };
}

describe('HttpClient failures', () => {
    test('resolve to { success: false, error } without logging', async (t: TestContext) => {
        const consoleError = t.mock.method(console, 'error', () => {});
        const tempMail = new TempMail('halit@rover.info');
        failRequests(tempMail);

        const results = [await tempMail.fetchInbox(), await tempMail.fetchMailById(1), await tempMail.deleteMailById(1)];

        for (const result of results) {
            assert.deepStrictEqual(result, { success: false, error: 'Request failed with status code 500' });
        }
        assert.strictEqual(consoleError.mock.callCount(), 0);
    });
});

describe('TEMP_MAIL_DOMAINS', () => {
    test('lists only the domains tempmail.plus offers', () => {
        assert.deepStrictEqual([...TEMP_MAIL_DOMAINS], [
            'mailto.plus', 'fexpost.com', 'fexbox.org', 'mailbox.in.ua', 'rover.info', 'fextemp.com', 'any.pink', 'merepost.com'
        ]);
    });
});
