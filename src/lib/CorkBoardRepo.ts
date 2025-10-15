import { fetchAuthSession } from "aws-amplify/auth";
import { fromCognitoIdentityPool } from "@aws-sdk/credential-providers";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

import { AWS_REGION, COGNITO_IDENTITY_POOL_ID, COGNITO_POOL_ID } from "@/config";

import { CorkBoard } from "./Corkboard"

const CORKBOARD_STATE_URL = 'https://seinen-corkboard.s3.us-east-1.amazonaws.com/corkboardState.json'

export default class CorkBoardRepo {
    private static _instance: CorkBoardRepo

    static get instance() {
        if (!this._instance) this._instance = new CorkBoardRepo()
        return this._instance
    }

    async getCorkBoard(): Promise<CorkBoard> {
        const latestVersion = await this.getLatestCorkBoardVersion()
        const resp = await fetch(CORKBOARD_STATE_URL + `?versionId=${encodeURIComponent(latestVersion)}`)
        return await resp.json()
    }

    private async getLatestCorkBoardVersion(): Promise<string> {
        const cacheBuster = new Date().getTime() + Math.random() * Math.pow(10, 6)

        const head = await fetch(
            CORKBOARD_STATE_URL + `?cacheBuster=${cacheBuster}`,
            { method: 'HEAD', cache: 'no-cache' }
        )

        if (!head.ok) throw new Error('Error fetching latest corkboard state version')

        const version = head.headers.get("x-amz-version-id");

        debugger

        if (!version) throw new Error("Versioning not enabled or header not exposed");

        return version;
    }

    async putCorkBoard(corkBoard: CorkBoard): Promise<void> {
        const s3 = await this.s3ForCurrentUser()

        await s3.send(
            new PutObjectCommand({
                Bucket: "seinen-corkboard",
                Key: `corkboardState.json`,
                Body: JSON.stringify(corkBoard),
                ContentType: "application/json"
            })
        );
    }

    private async s3ForCurrentUser() {
        const { tokens } = await fetchAuthSession();

        if (!tokens?.idToken) throw new Error("Not signed in");

        const idToken = tokens.idToken.toString();

        const loginsKey = `cognito-idp.${AWS_REGION}.amazonaws.com/${COGNITO_POOL_ID}`;

        const credentials = fromCognitoIdentityPool({
            clientConfig: { region: AWS_REGION },
            identityPoolId: COGNITO_IDENTITY_POOL_ID,
            logins: { [loginsKey]: idToken },
        });

        return new S3Client({ region: AWS_REGION, credentials });
    }
}

// export async function getCorkBoardLatest(): Promise<CorkBoard> {
//   const versionId = await latestVersionId();
//   const url = `${PUBLIC_URL}?versionId=${encodeURIComponent(versionId)}`;
//   const resp = await fetch(url, { cache: "default" }); // allow caching
//   if (!resp.ok) throw new Error(`GET failed: ${resp.status}`);
//   return resp.json();
// }

// async function latestVersionId(): Promise<string> {
//   // Revalidate with origin but don’t destroy GET caching.
//   const head = await fetch(PUBLIC_URL + "?_ts=" + Date.now(), {
//     method: "HEAD",
//     cache: "no-cache" // revalidate; HEAD response itself can be cached by intermediaries
//   });
//   if (!head.ok) throw new Error(`HEAD failed: ${head.status}`);

//   const v = head.headers.get("x-amz-version-id");
//   if (!v) throw new Error("Versioning not enabled or header not exposed");
//   if (v !== cachedVersionId) cachedVersionId = v;
//   return v;
// }
