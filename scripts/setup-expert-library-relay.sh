#!/bin/bash
set -euo pipefail
test "$(id -u)" = 0

public_key=${1:?Pass the expert library relay public key file}
ssh-keygen -lf "$public_key" >/dev/null
key=$(cat "$public_key")
[[ "$key" =~ ^ssh-ed25519\ [A-Za-z0-9+/=]+(\ .*)?$ ]]
user=expert-library-relay
home=/var/lib/expert-library-relay
runtime=/srv/304aistudio/expert-library-relay
if ! id "$user" >/dev/null 2>&1; then
    useradd --system --create-home --home-dir "$home" --shell /usr/sbin/nologin "$user"
fi
test "$(getent passwd "$user" | cut -d: -f6,7)" = "$home:/usr/sbin/nologin"
install -d -m 0700 -o "$user" -g "$user" "$home/.ssh"
install -d -m 0755 -o "$user" -g "$user" "$runtime"
authorized="$home/.ssh/authorized_keys"
touch "$authorized"
if ! grep -Fq "$key" "$authorized"; then
    printf 'restrict,port-forwarding,command="/usr/sbin/nologin" %s\n' "$key" >> "$authorized"
fi
chown "$user:$user" "$authorized"
chmod 0600 "$authorized"

config=/etc/ssh/sshd_config
backup=
if ! grep -q '^# BEGIN 304 EXPERT LIBRARY RELAY$' "$config"; then
    backup=$(mktemp "$config.before-expert-library.XXXXXXXX")
    cp -p "$config" "$backup"
    cat >> "$config" <<'CONFIG'

# BEGIN 304 EXPERT LIBRARY RELAY
Match User expert-library-relay
    AuthenticationMethods publickey
    PasswordAuthentication no
    AllowTcpForwarding remote
    PermitListen none
    AllowStreamLocalForwarding remote
    StreamLocalBindMask 0111
    StreamLocalBindUnlink yes
    X11Forwarding no
    AllowAgentForwarding no
    PermitTTY no
    ForceCommand /usr/sbin/nologin
Match all
# END 304 EXPERT LIBRARY RELAY
CONFIG
fi
if ! (
    sshd -t || exit 1
    effective=$(sshd -T -C user="$user",host=localhost,addr=127.0.0.1) || exit 1
    for expected in 'allowtcpforwarding remote' 'permitlisten none' 'allowstreamlocalforwarding remote' \
        'forcecommand /usr/sbin/nologin' 'authenticationmethods publickey'; do
        grep -Fxq "$expected" <<< "$effective" || exit 1
    done
    systemctl reload sshd
); then
    if [[ -n "$backup" ]]; then cp -p "$backup" "$config"; fi
    exit 1
fi
ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub
printf 'Expert library reverse Unix-socket relay ready.\n'
