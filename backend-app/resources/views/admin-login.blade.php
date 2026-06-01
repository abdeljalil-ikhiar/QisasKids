<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Qisas Kids Admin Login</title>
  <style>
    body { margin: 0; min-height: 100vh; display: grid; place-items: center; font-family: Inter, system-ui, sans-serif; background: #F5EDE0; color: #3A3530; }
    form { width: min(420px, calc(100vw - 32px)); background: rgba(255,255,255,.78); border: 1px solid #D4C5A8; border-radius: 24px; padding: 28px; box-shadow: 0 16px 40px rgba(74,84,67,.12); display: grid; gap: 14px; }
    h1 { margin: 0; color: #9A5C42; }
    p { color: #857A68; margin: 0 0 8px; }
    input { min-height: 48px; border-radius: 14px; border: 1px solid #D4C5A8; background: #FAF6EE; padding: 0 14px; font: inherit; }
    button { min-height: 50px; border: 0; border-radius: 14px; background: #C97D5D; color: white; font-weight: 900; cursor: pointer; }
    .error { color: #9A5C42; font-weight: 800; }
  </style>
</head>
<body>
  <form method="post" action="/admin-login">
    @csrf
    <h1>Qisas Kids Admin</h1>
    <p>Entre le mot de passe admin pour gérer le contenu.</p>
    @error('password') <div class="error">{{ $message }}</div> @enderror
    <input name="password" type="password" placeholder="Mot de passe" required autofocus>
    <button>Se connecter</button>
  </form>
</body>
</html>
