# Der Nachtzug – Apache-Konfiguration für Shared Hosting.
# Vorlage: tools/render-htaccess.sh setzt den Pfad zur .htpasswd ein und schaltet Abschnitte an/aus.

Options -Indexes
DirectoryIndex index.html

#@AUTH_BEGIN
# Passwortschutz für Seite und Audios. Die .htpasswd liegt AUSSERHALB des Webroots.
AuthType Basic
AuthName "Der Nachtzug"
AuthUserFile "__HTPASSWD_PATH__"
Require valid-user
#@AUTH_END

# Versteckte Dateien (.htaccess, .htaccess.tpl, .git …) nie ausliefern.
<FilesMatch "^\.">
  Require all denied
</FilesMatch>

<IfModule mod_rewrite.c>
  RewriteEngine On
#@HTTPS_BEGIN
  RewriteCond %{HTTPS} !=on
  RewriteCond %{HTTP:X-Forwarded-Proto} !=https
  RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [R=301,L]
#@HTTPS_END
</IfModule>

<IfModule mod_mime.c>
  AddType application/manifest+json .webmanifest
  AddType audio/mpeg .mp3
  AddType audio/mp4 .m4a
  AddType font/woff2 .woff2
  AddCharset utf-8 .html .json .js .css
</IfModule>

<IfModule mod_headers.c>
  Header always set X-Robots-Tag "noindex, nofollow"
  Header always set X-Content-Type-Options "nosniff"
  Header always set Referrer-Policy "no-referrer"
  Header always set Permissions-Policy "camera=(), microphone=(), geolocation=()"
  Header always set Content-Security-Policy "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; media-src 'self'; base-uri 'self'; form-action 'none'; frame-ancestors 'none'"

  # Seite und Inhalte immer frisch prüfen (ETag → 304), damit Korrekturen sofort ankommen.
  <FilesMatch "\.(html|json|webmanifest|mp3|m4a)$">
    Header set Cache-Control "no-cache"
  </FilesMatch>
</IfModule>

# Gehashte Build-Dateien ändern nie ihren Inhalt.
<IfModule mod_headers.c>
  <If "%{REQUEST_URI} =~ m#/assets/#">
    Header set Cache-Control "public, max-age=31536000, immutable"
  </If>
</IfModule>

<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/css text/javascript application/javascript application/json application/manifest+json image/svg+xml
</IfModule>
