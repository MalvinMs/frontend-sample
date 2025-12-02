import { useEffect, useState } from "react";
import { Badge, Card } from "flowbite-react";
import { getCloudflareAuthToken, decodeJWT } from "../utils/cookies";

interface CloudflareUser {
  email?: string;
  name?: string;
  sub?: string;
  exp?: number;
  iat?: number;
}

export default function CloudflareAuthDebug() {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<CloudflareUser | null>(null);
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    const cfToken = getCloudflareAuthToken();
    setToken(cfToken);

    if (cfToken) {
      const decoded = decodeJWT(cfToken) as CloudflareUser;
      setUser(decoded);

      // Check if token expired
      if (decoded?.exp) {
        const now = Math.floor(Date.now() / 1000);
        setIsExpired(decoded.exp < now);
      }
    }
  }, []);

  // Hanya tampilkan di development mode
  if (import.meta.env.PROD) {
    return null;
  }

  return (
    <Card className="mb-4">
      <h3 className="text-lg font-semibold">Cloudflare Auth Debug Info</h3>

      <div className="space-y-2">
        <div className="flex items-center gap-2">
          <span className="font-medium">Status:</span>
          {token ? (
            <Badge color={isExpired ? "failure" : "success"}>
              {isExpired ? "Token Expired" : "Authenticated"}
            </Badge>
          ) : (
            <Badge color="warning">No Token</Badge>
          )}
        </div>

        {user && (
          <>
            {user.email && (
              <div>
                <span className="font-medium">Email:</span> {user.email}
              </div>
            )}
            {user.name && (
              <div>
                <span className="font-medium">Name:</span> {user.name}
              </div>
            )}
            {user.sub && (
              <div>
                <span className="font-medium">Subject:</span>{" "}
                <code className="text-xs">{user.sub}</code>
              </div>
            )}
            {user.exp && (
              <div>
                <span className="font-medium">Expires:</span>{" "}
                {new Date(user.exp * 1000).toLocaleString()}
              </div>
            )}
            {user.iat && (
              <div>
                <span className="font-medium">Issued:</span>{" "}
                {new Date(user.iat * 1000).toLocaleString()}
              </div>
            )}
          </>
        )}

        {token && (
          <details className="mt-2">
            <summary className="cursor-pointer font-medium">
              View Token (truncated)
            </summary>
            <pre className="mt-2 overflow-x-auto rounded bg-gray-100 p-2 text-xs dark:bg-gray-800">
              {token.substring(0, 100)}...
            </pre>
          </details>
        )}
      </div>
    </Card>
  );
}
