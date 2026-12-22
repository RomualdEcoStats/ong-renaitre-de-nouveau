<?php
// Formulaire de contact du site ONG Renaître de Nouveau.
// Envoie chaque message dans Gmail (alias test-google-a) et dans la boîte LWS contact@.
declare(strict_types=1);

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');

const DESTINATAIRES = [
    'contact@renaitredenouveau.org.test-google-a.com',
    'contact@renaitredenouveau.org',
];
const EXPEDITEUR = 'contact@renaitredenouveau.org';
const MAX_PAR_HEURE = 5;

function repondre(int $code, bool $ok, string $erreur = ''): void
{
    http_response_code($code);
    echo json_encode(['ok' => $ok, 'erreur' => $erreur], JSON_UNESCAPED_UNICODE);
    exit;
}

function champ(string $nom): string
{
    $valeur = $_POST[$nom] ?? '';
    return is_string($valeur) ? trim($valeur) : '';
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    repondre(405, false, 'Méthode non autorisée');
}

// Champ invisible : seuls les robots le remplissent.
if (champ('site_web') !== '') {
    repondre(200, true);
}

$nom = champ('name');
$email = champ('email');
$sujet = champ('subject');
$message = champ('message');

if ($nom === '' || $sujet === '' || $message === ''
    || mb_strlen($nom) > 100 || mb_strlen($sujet) > 200 || mb_strlen($message) > 2000
    || strlen($email) > 255 || !filter_var($email, FILTER_VALIDATE_EMAIL)
    || preg_match('/[\r\n]/', $nom . $email . $sujet)
) {
    repondre(422, false, 'Champs invalides');
}

// Au plus MAX_PAR_HEURE messages par heure et par adresse IP (adresse gardée sous forme hachée).
$fichier = sys_get_temp_dir() . '/rn-contact-' . hash('sha256', (string) ($_SERVER['REMOTE_ADDR'] ?? ''));
$envois = is_file($fichier) ? array_filter(explode(',', (string) file_get_contents($fichier))) : [];
$envois = array_filter($envois, static fn($t) => (int) $t > time() - 3600);
if (count($envois) >= MAX_PAR_HEURE) {
    repondre(429, false, 'Trop de messages, réessayez plus tard');
}

$entetes = [
    'From' => mb_encode_mimeheader('Site ONG Renaître de Nouveau', 'UTF-8') . ' <' . EXPEDITEUR . '>',
    'Reply-To' => $email,
    'MIME-Version' => '1.0',
    'Content-Type' => 'text/plain; charset=UTF-8',
    'Content-Transfer-Encoding' => 'base64',
];
$corps = "Message reçu depuis le formulaire de contact du site.\n\n"
    . "Nom : $nom\nE-mail : $email\nSujet : $sujet\n\n$message\n";
$corps = chunk_split(base64_encode($corps));
$objet = mb_encode_mimeheader('[Site] ' . $sujet, 'UTF-8');

$reussis = 0;
foreach (DESTINATAIRES as $destinataire) {
    if (mail($destinataire, $objet, $corps, $entetes, '-f' . EXPEDITEUR)) {
        $reussis++;
    }
}
if ($reussis === 0) {
    repondre(500, false, "L'envoi a échoué");
}

$envois[] = time();
file_put_contents($fichier, implode(',', $envois), LOCK_EX);
repondre(200, true);
