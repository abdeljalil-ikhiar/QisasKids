<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Qisas Kids Admin</title>
  <style>
    :root { --sage:#A8B89E; --sage-dark:#4A5443; --sage-soft:#F2F5EE; --beige:#F5EDE0; --soft:#FAF6EE; --line:#D4C5A8; --terra:#C97D5D; --terra-dark:#9A5C42; --gold:#D4A574; --ink:#3A3530; --muted:#857A68; --shadow:0 14px 36px rgba(74,84,67,.10); }
    * { box-sizing: border-box; }
    body { margin: 0; font-family: Inter, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif; background: radial-gradient(circle at top left, #fff7ea, var(--beige)); color: var(--ink); }
    .layout { display: grid; grid-template-columns: 250px 1fr; min-height: 100vh; }
    aside { position: sticky; top: 0; height: 100vh; padding: 24px 18px; background: rgba(255,255,255,.62); border-right: 1px solid rgba(212,197,168,.8); backdrop-filter: blur(8px); }
    main { padding: 28px; max-width: 1220px; width: 100%; }
    .brand { display: flex; align-items: center; gap: 12px; margin-bottom: 28px; }
    .mark { width: 46px; height: 46px; border-radius: 16px; display: grid; place-items: center; background: var(--terra); color: white; font-weight: 900; }
    .brand strong { display: block; color: var(--terra-dark); font-size: 18px; }
    .brand span, p, small { color: var(--muted); }
    nav { display: grid; gap: 8px; }
    nav a, .logout { padding: 11px 12px; border-radius: 12px; color: var(--muted); font-weight: 800; text-decoration: none; background: transparent; border: 0; text-align: left; cursor: pointer; font: inherit; }
    nav a:hover, nav a.active, .logout:hover { background: var(--soft); color: var(--terra-dark); }
    nav a.active { box-shadow: inset 3px 0 0 var(--terra); }
    .hero { display: flex; align-items: flex-end; justify-content: space-between; gap: 20px; margin-bottom: 22px; }
    h1 { margin: 0; color: var(--ink); font-size: 32px; letter-spacing: -.02em; }
    h2 { margin: 0 0 14px; color: var(--ink); font-size: 21px; }
    h3 { margin: 0 0 10px; font-size: 16px; }
    .pill { display: inline-flex; padding: 9px 12px; border-radius: 999px; background: var(--sage-soft); color: var(--sage-dark); font-weight: 800; font-size: 13px; }
    .stats { display: grid; grid-template-columns: repeat(4, minmax(0,1fr)); gap: 14px; margin-bottom: 22px; }
    .stat, section, .preview { background: rgba(255,255,255,.76); border: 1px solid rgba(212,197,168,.82); border-radius: 22px; padding: 20px; box-shadow: var(--shadow); }
    .stat b { display: block; font-size: 28px; color: var(--terra-dark); }
    .stat span { color: var(--muted); font-weight: 700; font-size: 13px; }
    section { margin: 18px 0; }
    .section-head { display: flex; align-items: center; justify-content: space-between; gap: 16px; margin-bottom: 14px; }
    .hint { font-size: 13px; color: var(--muted); margin: 0; }
    form { display: grid; gap: 12px; }
    label { display: grid; gap: 6px; color: var(--muted); font-size: 12px; font-weight: 900; text-transform: uppercase; letter-spacing: .06em; }
    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); gap: 12px; }
    input, textarea, select { width: 100%; min-height: 46px; border: 1px solid var(--line); border-radius: 14px; padding: 11px 13px; background: var(--soft); color: var(--ink); font: inherit; outline: none; }
    input:focus, textarea:focus, select:focus { border-color: var(--terra); box-shadow: 0 0 0 3px rgba(201,125,93,.14); }
    textarea { min-height: 124px; resize: vertical; }
    button { min-height: 46px; border: 0; border-radius: 14px; background: linear-gradient(180deg, #D98D69, var(--terra)); color: white; font-weight: 900; cursor: pointer; box-shadow: 0 10px 22px rgba(201,125,93,.22); }
    .danger { background: #D4A8A0; box-shadow: none; }
    .mini { min-height: 34px; border-radius: 10px; padding: 0 10px; font-size: 12px; }
    .content-table { display: grid; gap: 10px; }
    .row { display: grid; grid-template-columns: 1.2fr .55fr .6fr .7fr .7fr; align-items: center; gap: 12px; padding: 12px 14px; border-radius: 14px; background: var(--soft); border: 1px solid #E8DCC4; }
    .row.header { background: transparent; border: 0; color: var(--muted); font-size: 12px; font-weight: 900; text-transform: uppercase; }
    .name { font-weight: 900; }
    .badge { justify-self: start; padding: 5px 10px; border-radius: 999px; background: #FFF5DF; color: var(--terra-dark); font-size: 12px; font-weight: 900; }
    .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px; }
    .card { padding: 14px; border-radius: 16px; background: var(--soft); border: 1px solid #E8DCC4; display: grid; gap: 8px; }
    .card form { margin-top: 6px; }
    .card-edit { border-top: 1px solid #E8DCC4; padding-top: 12px; }
    .preview { margin-top: 14px; display: grid; grid-template-columns: 90px 1fr; gap: 14px; align-items: center; }
    .preview .symbol { width: 74px; height: 74px; border-radius: 999px; background: var(--gold); display: grid; place-items: center; font-size: 30px; color: white; border: 4px solid white; }
    audio, img { max-width: 100%; }
    img.thumb { width: 100%; max-height: 120px; object-fit: cover; border-radius: 12px; border: 1px solid var(--line); }
    @media (max-width: 900px) { .layout { grid-template-columns: 1fr; } aside { position: static; height: auto; border-right: 0; border-bottom: 1px solid var(--line); } nav { grid-template-columns: repeat(2, minmax(0, 1fr)); } .stats { grid-template-columns: repeat(2, minmax(0,1fr)); } .hero { display: block; } .row { grid-template-columns: 1fr 1fr; } main { padding: 18px; } }
  </style>
</head>
<body>
@php
  $query = array_filter(['token' => $token]);
  $titles = [
    'overview' => ['Vue d\'ensemble', 'Resume rapide de tout le contenu.'],
    'prophets' => ['Prophetes', 'Ajoute et organise les prophetes.'],
    'stories' => ['Pages histoires', 'Ajoute textes, images et audios des histoires.'],
    'quiz' => ['Questions quiz', 'Ajoute les questions et les choix.'],
    'duas' => ['Du\'as', 'Ajoute les du\'as, audios et images.'],
    'preview' => ['Preview enfant', 'Verifie comment le contenu apparaitra aux enfants.'],
  ];
  $pageKey = isset($page) && is_string($page) ? $page : 'overview';
  $currentTitle = array_key_exists($pageKey, $titles) ? $titles[$pageKey] : $titles['overview'];
  [$pageTitle, $pageSubtitle] = $currentTitle;
@endphp
<div class="layout">
  <aside>
    <div class="brand"><div class="mark">QK</div><div><strong>Qisas Kids</strong><span>Console contenu</span></div></div>
    <nav>
      <a class="{{ $page === 'overview' ? 'active' : '' }}" href="{{ route('admin-dashboard', $query) }}">Vue d'ensemble</a>
      <a class="{{ $page === 'prophets' ? 'active' : '' }}" href="{{ route('admin-dashboard.prophets', $query) }}">Prophetes</a>
      <a class="{{ $page === 'stories' ? 'active' : '' }}" href="{{ route('admin-dashboard.stories', $query) }}">Pages histoires</a>
      <a class="{{ $page === 'quiz' ? 'active' : '' }}" href="{{ route('admin-dashboard.quiz', $query) }}">Questions quiz</a>
      <a class="{{ $page === 'duas' ? 'active' : '' }}" href="{{ route('admin-dashboard.duas', $query) }}">Du'as</a>
      <a class="{{ $page === 'preview' ? 'active' : '' }}" href="{{ route('admin-dashboard.preview', $query) }}">Preview enfant</a>
      <form method="post" action="{{ route('admin-logout') }}">@csrf<button class="logout">Deconnexion</button></form>
    </nav>
  </aside>

  <main>
    <div class="hero">
      <div><h1>{{ $pageTitle }}</h1><p>{{ $pageSubtitle }}</p></div>
      <span class="pill">Admin connecte</span>
    </div>

    @if($page === 'overview')
      <div class="stats">
        <div class="stat"><b>{{ $prophets->count() }}</b><span>Prophetes</span></div>
        <div class="stat"><b>{{ $prophets->sum(fn($p) => $p->story?->pages?->count() ?? 0) }}</b><span>Pages</span></div>
        <div class="stat"><b>{{ $prophets->sum(fn($p) => $p->quizzes->first()?->questions?->count() ?? 0) }}</b><span>Questions</span></div>
        <div class="stat"><b>{{ $duas->count() }}</b><span>Du'as</span></div>
      </div>

      <section>
        <div class="section-head"><h2>Contenu actuel</h2><p class="hint">Resume rapide par prophete</p></div>
        <div class="content-table">
          <div class="row header"><span>Prophete</span><span>Pages</span><span>Questions</span><span>Statut</span><span>Action</span></div>
          @foreach ($prophets as $prophet)
            <div class="row">
              <span class="name">{{ $prophet->name }}</span>
              <span>{{ $prophet->story?->pages?->count() ?? 0 }}</span>
              <span>{{ $prophet->quizzes->first()?->questions?->count() ?? 0 }}</span>
              <span class="badge">{{ $prophet->is_premium ? 'Premium' : 'Gratuit' }}</span>
              <form method="post" action="/admin-dashboard/prophets/{{ $prophet->id }}">@csrf @method('delete')<input type="hidden" name="token" value="{{ $token }}"><button class="mini danger">Supprimer</button></form>
            </div>
          @endforeach
        </div>
      </section>
    @endif

    @if($page === 'prophets')
      <section>
        <div class="section-head"><h2>Ajouter / modifier un prophete</h2><p class="hint">L'identifiant technique se cree automatiquement.</p></div>
        <form method="post" action="/admin-dashboard/prophet" enctype="multipart/form-data">
          @csrf
          <input type="hidden" name="token" value="{{ $token }}">
          <div class="grid">
            <label>Nom<input name="name" placeholder="Nouh" required></label>
            <label>Ordre<input name="display_order" type="number" min="1" value="1" required></label>
            <input type="hidden" name="symbol" value="star">
          </div>
          <div class="grid">
            <label>Image upload<input name="image_file" type="file" accept="image/*"></label>
            <label>Symbol upload<input name="symbol_file" type="file" accept="image/*"></label>
          </div>
          <div class="grid">
            <label>Premium<select name="is_premium"><option value="0">Non</option><option value="1">Oui</option></select></label>
            <label>Actif<select name="is_active"><option value="1">Oui</option><option value="0">Non</option></select></label>
          </div>
          <button>Enregistrer le prophete</button>
        </form>
      </section>

      <section>
        <div class="section-head"><h2>Liste des prophetes</h2><p class="hint">{{ $prophets->count() }} prophetes</p></div>
        <div class="cards">
          @foreach ($prophets as $prophet)
            <div class="card">
              <strong>{{ $prophet->display_order }}. {{ $prophet->name }}</strong>
              <small>{{ $prophet->slug }} · {{ $prophet->symbol }} · {{ $prophet->is_premium ? 'Premium' : 'Gratuit' }}</small>
              @if($prophet->symbol_url)<img class="thumb" src="{{ $prophet->symbol_url }}" alt="">@endif
              @if($prophet->image_url)<img class="thumb" src="{{ $prophet->image_url }}" alt="">@endif
              <form class="card-edit" method="post" action="/admin-dashboard/prophet" enctype="multipart/form-data">
                @csrf
                <input type="hidden" name="token" value="{{ $token }}">
                <input type="hidden" name="slug" value="{{ $prophet->slug }}">
                <input type="hidden" name="image_url" value="{{ $prophet->image_url }}">
                <input type="hidden" name="symbol_url" value="{{ $prophet->symbol_url }}">
                <div class="grid">
                  <label>Nom<input name="name" value="{{ $prophet->name }}" required></label>
                  <label>Ordre<input name="display_order" type="number" min="1" value="{{ $prophet->display_order }}" required></label>
                  <input type="hidden" name="symbol" value="{{ $prophet->symbol ?: 'star' }}">
                </div>
                <div class="grid">
                  <label>Image upload<input name="image_file" type="file" accept="image/*"></label>
                  <label>Symbol upload<input name="symbol_file" type="file" accept="image/*"></label>
                </div>
                <div class="grid">
                  <label>Premium<select name="is_premium"><option value="0" @selected(!$prophet->is_premium)>Non</option><option value="1" @selected($prophet->is_premium)>Oui</option></select></label>
                  <label>Actif<select name="is_active"><option value="1" @selected($prophet->is_active)>Oui</option><option value="0" @selected(!$prophet->is_active)>Non</option></select></label>
                </div>
                <button class="mini">Modifier</button>
              </form>
              <form method="post" action="/admin-dashboard/prophets/{{ $prophet->id }}">@csrf @method('delete')<input type="hidden" name="token" value="{{ $token }}"><button class="mini danger">Supprimer</button></form>
            </div>
          @endforeach
        </div>
      </section>
    @endif

    @if($page === 'stories')
      <section>
        <div class="section-head"><h2>Ajouter / modifier une page d'histoire</h2></div>
        <form method="post" action="/admin-dashboard/story-page" enctype="multipart/form-data">
          @csrf
          <input type="hidden" name="token" value="{{ $token }}">
          <div class="grid">
            <label>Prophete<select name="prophet">@foreach ($prophets as $prophet)<option value="{{ $prophet->slug }}">{{ $prophet->name }}</option>@endforeach</select></label>
            <label>Titre<input name="title" placeholder="L'arche de Nouh" required></label>
            <label>Minutes<input name="reading_minutes" type="number" min="1" value="5"></label>
            <label>Page<input name="page_number" type="number" min="1" value="1"></label>
          </div>
          <label>Resume<textarea name="summary" placeholder="Resume court de l'histoire"></textarea></label>
          <label>Texte de la page<textarea name="body" placeholder="Texte adapte aux enfants" required></textarea></label>
          <div class="grid">
            <label>Audio upload<input name="audio_file" type="file" accept="audio/*"></label>
            <label>Image upload<input name="image_file" type="file" accept="image/*"></label>
            <label>Duree<input name="audio_duration" placeholder="1:24"></label>
          </div>
          <button>Enregistrer la page</button>
        </form>
      </section>

      <section>
        <div class="section-head"><h2>Pages existantes</h2><p class="hint">Textes, audios et images</p></div>
        <div class="cards">
          @foreach ($prophets as $prophet)
            @foreach ($prophet->story?->pages ?? [] as $storyPage)
              <div class="card">
                <strong>{{ $prophet->name }} · page {{ $storyPage->page_number }}</strong>
                <small>{{ Str::limit($storyPage->body, 120) }}</small>
                @if($storyPage->image_url)<img class="thumb" src="{{ $storyPage->image_url }}" alt="">@endif
                @if($storyPage->audio_url)<audio controls src="{{ $storyPage->audio_url }}"></audio>@endif
                <form class="card-edit" method="post" action="/admin-dashboard/story-page" enctype="multipart/form-data">
                  @csrf
                  <input type="hidden" name="token" value="{{ $token }}">
                  <input type="hidden" name="audio_url" value="{{ $storyPage->audio_url }}">
                  <input type="hidden" name="image_url" value="{{ $storyPage->image_url }}">
                  <div class="grid">
                    <label>Prophete<select name="prophet">@foreach ($prophets as $optionProphet)<option value="{{ $optionProphet->slug }}" @selected($optionProphet->id === $prophet->id)>{{ $optionProphet->name }}</option>@endforeach</select></label>
                    <label>Titre<input name="title" value="{{ $prophet->story?->title }}" required></label>
                    <label>Minutes<input name="reading_minutes" type="number" min="1" value="{{ $prophet->story?->reading_minutes ?? 5 }}"></label>
                    <label>Page<input name="page_number" type="number" min="1" value="{{ $storyPage->page_number }}"></label>
                  </div>
                  <label>Resume<textarea name="summary">{{ $prophet->story?->summary }}</textarea></label>
                  <label>Texte de la page<textarea name="body" required>{{ $storyPage->body }}</textarea></label>
                  <div class="grid">
                    <label>Audio upload<input name="audio_file" type="file" accept="audio/*"></label>
                    <label>Image upload<input name="image_file" type="file" accept="image/*"></label>
                    <label>Duree<input name="audio_duration" value="{{ $storyPage->audio_duration }}"></label>
                  </div>
                  <button class="mini">Modifier la page</button>
                </form>
                <form method="post" action="/admin-dashboard/story-pages/{{ $storyPage->id }}">@csrf @method('delete')<input type="hidden" name="token" value="{{ $token }}"><button class="mini danger">Supprimer la page</button></form>
              </div>
            @endforeach
          @endforeach
        </div>
      </section>
    @endif

    @if($page === 'quiz')
      <section>
        <div class="section-head"><h2>Ajouter / modifier une question</h2><p class="hint">Choix separes par |</p></div>
        <form method="post" action="/admin-dashboard/quiz-question">
          @csrf
          <input type="hidden" name="token" value="{{ $token }}">
          <div class="grid">
            <label>Prophete<select name="prophet">@foreach ($prophets as $prophet)<option value="{{ $prophet->slug }}">{{ $prophet->name }}</option>@endforeach</select></label>
            <label>Ordre<input name="sort_order" type="number" min="1" value="1"></label>
            <label>Bonne reponse<input name="answer_index" type="number" min="0" max="4" value="0"></label>
          </div>
          <label>Question<textarea name="prompt" placeholder="Que construisit Nouh ?" required></textarea></label>
          <label>Choix<input name="choices" placeholder="Une arche|Un palais|Une montagne" required></label>
          <button>Enregistrer la question</button>
        </form>
      </section>

      <section>
        <div class="section-head"><h2>Questions existantes</h2><p class="hint">Par prophete</p></div>
        <div class="cards">
          @foreach ($prophets as $prophet)
            @foreach ($prophet->quizzes->first()?->questions ?? [] as $question)
              <div class="card">
                <strong>{{ $prophet->name }} · Q{{ $question->sort_order }}</strong>
                <small>{{ $question->prompt }}</small>
                <small>{{ implode(' | ', $question->choices) }} · reponse {{ $question->answer_index }}</small>
                <form class="card-edit" method="post" action="/admin-dashboard/quiz-question">
                  @csrf
                  <input type="hidden" name="token" value="{{ $token }}">
                  <div class="grid">
                    <label>Prophete<select name="prophet">@foreach ($prophets as $optionProphet)<option value="{{ $optionProphet->slug }}" @selected($optionProphet->id === $prophet->id)>{{ $optionProphet->name }}</option>@endforeach</select></label>
                    <label>Ordre<input name="sort_order" type="number" min="1" value="{{ $question->sort_order }}"></label>
                    <label>Bonne reponse<input name="answer_index" type="number" min="0" max="4" value="{{ $question->answer_index }}"></label>
                  </div>
                  <label>Question<textarea name="prompt" required>{{ $question->prompt }}</textarea></label>
                  <label>Choix<input name="choices" value="{{ implode('|', $question->choices) }}" required></label>
                  <button class="mini">Modifier la question</button>
                </form>
                <form method="post" action="/admin-dashboard/quiz-questions/{{ $question->id }}">@csrf @method('delete')<input type="hidden" name="token" value="{{ $token }}"><button class="mini danger">Supprimer</button></form>
              </div>
            @endforeach
          @endforeach
        </div>
      </section>
    @endif

    @if($page === 'duas')
      <section>
        <div class="section-head"><h2>Ajouter / modifier une du'a</h2></div>
        <form method="post" action="/admin-dashboard/dua" enctype="multipart/form-data">
          @csrf
          <input type="hidden" name="token" value="{{ $token }}">
          <div class="grid">
            <label>Titre<input name="title" placeholder="Avant de manger" required></label>
            <label>Categorie<input name="category" value="quotidien" required></label>
            <label>Ordre<input name="sort_order" type="number" min="1" value="1"></label>
            <input type="hidden" name="symbol" value="star">
          </div>
          <label>Arabe<textarea name="arabic" required></textarea></label>
          <label>Translitteration<input name="transliteration" required></label>
          <label>Traduction<textarea name="translation"></textarea></label>
          <div class="grid">
            <label>Audio upload<input name="audio_file" type="file" accept="audio/*"></label>
            <label>Image upload<input name="image_file" type="file" accept="image/*"></label>
            <label>Symbol upload<input name="symbol_file" type="file" accept="image/*"></label>
          </div>
          <button>Enregistrer la du'a</button>
        </form>
      </section>

      <section>
        <div class="section-head"><h2>Du'as existantes</h2><p class="hint">{{ $duas->count() }} du'as</p></div>
        <div class="cards">
          @foreach ($duas as $dua)
            <div class="card">
              <strong>{{ $dua->title }}</strong>
              <small>{{ $dua->category }} · {{ $dua->symbol }}</small>
              @if($dua->symbol_url)<img class="thumb" src="{{ $dua->symbol_url }}" alt="">@endif
              @if($dua->image_url)<img class="thumb" src="{{ $dua->image_url }}" alt="">@endif
              @if($dua->audio_url)<audio controls src="{{ $dua->audio_url }}"></audio>@endif
              <form class="card-edit" method="post" action="/admin-dashboard/dua" enctype="multipart/form-data">
                @csrf
                <input type="hidden" name="token" value="{{ $token }}">
                <input type="hidden" name="audio_url" value="{{ $dua->audio_url }}">
                <input type="hidden" name="image_url" value="{{ $dua->image_url }}">
                <input type="hidden" name="symbol_url" value="{{ $dua->symbol_url }}">
                <div class="grid">
                  <label>Titre<input name="title" value="{{ $dua->title }}" required></label>
                  <label>Categorie<input name="category" value="{{ $dua->category }}" required></label>
                  <label>Ordre<input name="sort_order" type="number" min="1" value="{{ $dua->sort_order }}"></label>
                  <input type="hidden" name="symbol" value="{{ $dua->symbol ?: 'star' }}">
                </div>
                <label>Arabe<textarea name="arabic" required>{{ $dua->arabic }}</textarea></label>
                <label>Translitteration<input name="transliteration" value="{{ $dua->transliteration }}" required></label>
                <label>Traduction<textarea name="translation">{{ $dua->translation }}</textarea></label>
                <div class="grid">
                  <label>Audio upload<input name="audio_file" type="file" accept="audio/*"></label>
                  <label>Image upload<input name="image_file" type="file" accept="image/*"></label>
                  <label>Symbol upload<input name="symbol_file" type="file" accept="image/*"></label>
                </div>
                <button class="mini">Modifier la du'a</button>
              </form>
              <form method="post" action="/admin-dashboard/duas/{{ $dua->id }}">@csrf @method('delete')<input type="hidden" name="token" value="{{ $token }}"><button class="mini danger">Supprimer la du'a</button></form>
            </div>
          @endforeach
        </div>
      </section>
    @endif

    @if($page === 'preview')
      <section>
        <div class="section-head"><h2>Preview enfant</h2><p class="hint">Apercu rapide du premier contenu disponible.</p></div>
        @php $first = $prophets->first(fn($p) => $p->story && $p->story->pages->count()); $previewPage = $first?->story?->pages?->first(); @endphp
        <div class="preview">
          <div class="symbol">{{ $first?->symbol ?? 'star' }}</div>
          <div>
            <h3>{{ $first?->story?->title ?? 'Aucune histoire encore' }}</h3>
            <p>{{ $previewPage ? Str::limit($previewPage->body, 220) : 'Ajoute une page pour voir l\'apercu.' }}</p>
          </div>
        </div>
      </section>
    @endif
  </main>
</div>
</body>
</html>
