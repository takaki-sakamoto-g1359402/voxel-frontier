# Voxel Frontier Devlog Post

## English

Title: Voxel Frontier - original browser voxel sandbox MVP

I built the first playable MVP of **Voxel Frontier**, an original browser-playable voxel sandbox made with Vite, TypeScript, and Three.js.

What is playable now:

- Procedural chunk-based voxel terrain.
- Original runtime-generated block textures and colors.
- First-person movement with mouse look, jump, gravity, and terrain collision.
- Left click to remove blocks, right click to place the selected block.
- Six-slot hotbar with number keys and mouse-wheel selection.
- Sky, fog, lighting, crosshair, help overlay, FPS/debug readouts.
- localStorage persistence for world edits.
- Static build suitable for GitHub Pages, Vercel, Netlify, or Cloudflare Pages.

Runtime screenshot:

![Runtime screenshot](../public/screenshots/voxel-frontier-runtime.png)

Generated preview image:

![Generated preview](../public/screenshots/voxel-frontier-preview.svg)

Playable URL: https://takaki-sakamoto-g1359402.github.io/voxel-frontier/

Repository: https://github.com/takaki-sakamoto-g1359402/voxel-frontier

Next improvements I am considering:

- Better terrain biome variety.
- Water, caves, and richer landmarks.
- A compact crafting/building loop.
- Mobile-friendly controls.
- More aggressive chunk meshing optimization.
- Runtime screenshot capture for release posts.

Legal note: Voxel Frontier is an original voxel sandbox prototype. It is not affiliated with, endorsed by, sponsored by, or connected to Minecraft, Mojang, or Microsoft. It does not use protected names, logos, copied textures, sounds, UI, characters, or copyrighted assets from those entities.

## Japanese

タイトル: Voxel Frontier - ブラウザで遊べるオリジナルVoxelサンドボックスMVP

**Voxel Frontier** の最初のプレイ可能なMVPを作りました。Vite、TypeScript、Three.jsで作った、ブラウザ上で動くオリジナルのVoxelサンドボックスです。

現在遊べる内容:

- チャンク単位のプロシージャル地形生成。
- ランタイム生成のオリジナルブロックテクスチャとカラー。
- マウス視点移動、WASD移動、ジャンプ、重力、地形コリジョン。
- 左クリックでブロック破壊、右クリックで選択中ブロックを設置。
- 6スロットのホットバー、数字キーとマウスホイールで選択。
- 空、フォグ、ライト、クロスヘア、ヘルプ表示、FPS/デバッグ情報。
- localStorageによるワールド編集の保存/読み込み。
- GitHub Pages、Vercel、Netlify、Cloudflare Pagesなどへ静的デプロイ可能。

実行スクリーンショット:

![Runtime screenshot](../public/screenshots/voxel-frontier-runtime.png)

生成プレビュー画像:

![Generated preview](../public/screenshots/voxel-frontier-preview.svg)

プレイURL: https://takaki-sakamoto-g1359402.github.io/voxel-frontier/

リポジトリ: https://github.com/takaki-sakamoto-g1359402/voxel-frontier

次に改善したいこと:

- 地形バイオームの追加。
- 水、洞窟、ランドマークの追加。
- 小さなクラフト/建築ループ。
- モバイル向け操作。
- チャンクメッシュ最適化。
- リリース投稿用の実機スクリーンショット取得。

法的メモ: Voxel FrontierはオリジナルのVoxelサンドボックス試作です。Minecraft、Mojang、Microsoftとは提携、後援、承認、関係がありません。また、それらの保護された名称、ロゴ、コピーされたテクスチャ、音、UI、キャラクター、著作権資産は使用していません。
