# Perubahan teks legal untuk ditinjau (R6)

Dibuat otomatis dari selisih `public/{privacy,terms,data-deletion}/index.html` (upstream) dan hasil build `/tmp/dist-r6/client`, 2026-12-12.
Total: 44 penggantian nama "Postflare" → "SebarPost", 13 penggantian kata "workspace" → "team"/"teams". Tidak ada klausul ditambah, dihapus atau diubah maknanya; tautan dan struktur HTML tidak berubah.

**Peringatan:** di instance yang dideploy, ketiga halaman ini dirender worker (`worker/lib/legal.ts`, `assets.run_worker_first`), jadi berkas ini hanya cadangan. Teks yang dilihat reviewer TikTok/YouTube/Meta adalah versi worker sampai R0 menambah transform worker. Lihat status/r6.md.

## /privacy/ (36 penggantian, sisa "postflare" di hasil: 0)

| Jenis | Konteks asli | Perubahan |
|---|---|---|
| nama | …th,initial-scale=1"> Privacy Policy · Postflare… | Postflare → SebarPost |
| nama | …or:#888} PostflarePrivacy Policy<p class="mute… | Postflare → SebarPost |
| nama | …muted">Last updated: October 20, 2026 Postflare is open-source social media scheduling softw… | Postflare → SebarPost |
| nama | …ource social media scheduling software. This Postflare instance is run by its operator (“the operat… | Postflare → SebarPost |
| nama | …d="operator">Who is responsible Each Postflare instance is run independently by its operato… | Postflare → SebarPost |
| nama | …rsonal data it processes. The authors of the Postflare software do not receive any data from this i… | Postflare → SebarPost |
| kata | …ddress, a hashed password, your role and the workspaces you belong to, and your sign-in sessions (in… | workspaces → teams |
| nama | …month, your use case and how you heard about Postflare. With them we store the IP address, country… | Postflare → SebarPost |
| nama | …nd similar counts of posts published through Postflare, and follower and post counts of connected a… | Postflare → SebarPost |
| kata | …ng>Tracked App Store links (if your workspace uses them): the number of clicks per link an… | workspace → team |
| nama | …ontain the text of your posts. Postflare sets one cookie, the sign-in session cookie,… | Postflare → SebarPost |
| kata | …ess tokens, show you and the members of your workspace the posts' status and performance, send the… | workspace → team |
| kata | …nect an AI assistant or another tool to your workspace through an API key or MCP, that tool can rea… | workspace → team |
| kata | …y or MCP, that tool can read and change your workspace's data on your behalf; it is your choice and… | workspace → team |
| nama | …a When you connect a TikTok account, Postflare uses TikTok's Login Kit and Content Posting… | Postflare → SebarPost |
| nama | …: your username (and profile link), shown in Postflare and used to link to your published posts.</l… | Postflare → SebarPost |
| nama | …ntent disclosure you choose. Before posting, Postflare reads your creator info (the privacy options… | Postflare → SebarPost |
| nama | …share counts of the posts published through Postflare (looked up by their ids only), and your acco… | Postflare → SebarPost |
| nama | …the images from this instance's media links. Postflare does not read your direct messages, comments… | Postflare → SebarPost |
| kata | …is shown only to you and the members of your workspace. Your use of TikTok remains subject to <a hr… | workspace → team |
| nama | …app permissions, then remove this app. Postflare then can no longer post or read anything, an… | Postflare → SebarPost |
| nama | …the data stored here, remove the account in Postflare (Accounts → the account → Remove):… | Postflare → SebarPost |
| nama | …count, a Threads profile or a Facebook Page, Postflare uses Meta's APIs only to publish the posts,… | Postflare → SebarPost |
| nama | …follower counts) of posts published through Postflare and of the account, to show the user their p… | Postflare → SebarPost |
| nama | …account, to show the user their performance. Postflare does not read direct messages, does not read… | Postflare → SebarPost |
| kata | …wn only to the user and the members of their workspace. Removing the app in Facebook, Instagram or… | workspace → team |
| nama | …> When a user connects a YouTube channel, Postflare uses the YouTube Data API only to upload vid… | Postflare → SebarPost |
| nama | …d comment counts of videos published through Postflare and the channel's subscriber and video count… | Postflare → SebarPost |
| nama | …o counts to show the user their performance. Postflare's use and transfer of information received f… | Postflare → SebarPost |
| nama | …for advertising, or used to train AI models. Postflare uses YouTube API Services: by connecting a c… | Postflare → SebarPost |
| nama | …, Pinterest or Reddit) the same rules apply: Postflare uses its official API only to read your basi… | Postflare → SebarPost |
| kata | …and sign-in links are stored only as hashes. Workspaces are isolated from each other and members onl… | Workspaces → Teams |
| kata | …: until you remove the account or delete the workspace. Media files: until you delete them… | workspace → team |
| kata | …counts, delete posts and media, and delete a workspace you own. For anything else, including a copy… | workspace → team |
| nama | …ing data Disconnecting an account in Postflare deletes its stored tokens and profile data.… | Postflare → SebarPost |
| nama | …tokens and profile data. You can also revoke Postflare's access at any time from the connected plat… | Postflare → SebarPost |

## /terms/ (13 penggantian, sisa "postflare" di hasil: 0)

| Jenis | Konteks asli | Perubahan |
|---|---|---|
| nama | …,initial-scale=1"> Terms of Service · Postflare… | Postflare → SebarPost |
| nama | …or:#888} PostflareTerms of Service<p class="mu… | Postflare → SebarPost |
| nama | …muted">Last updated: October 20, 2026 Postflare is open-source, self-hosted software for sch… | Postflare → SebarPost |
| nama | …shing content to social media accounts. This Postflare instance is run by its operator (“the operat… | Postflare → SebarPost |
| nama | …a>. The service Postflare lets you connect your social media accounts,… | Postflare → SebarPost |
| kata | …count and for the members you invite to your workspaces. The operator may suspend or close an… | workspaces → teams |
| kata | …operator may suspend or close an account or workspace, or disconnect an account from it, if it bre… | workspace → team |
| nama | …ble-use">Acceptable use When you use Postflare you must comply with the terms of every plat… | Postflare → SebarPost |
| nama | …id="platforms">Third-party platforms Postflare uses the official APIs of connected platform… | Postflare → SebarPost |
| nama | …hese platforms and their features is outside Postflare's control: a platform can change or limit it… | Postflare → SebarPost |
| nama | …ng decisions about your accounts or content. Postflare shows the status of every post, but cannot g… | Postflare → SebarPost |
| kata | …remove your connected accounts, delete your workspaces, and ask the operator of this instance to de… | workspaces → teams |
| nama | …d="open-source">Open-source software Postflare is open-source software licensed under the <… | Postflare → SebarPost |

## /data-deletion/ (8 penggantian, sisa "postflare" di hasil: 0)

| Jenis | Konteks asli | Perubahan |
|---|---|---|
| nama | …dth,initial-scale=1"> Data Deletion · Postflare… | Postflare → SebarPost |
| nama | …defer> PostflareData Deletion <section id="s… | Postflare → SebarPost |
| nama | …d">Looking up your request… Postflare is open-source, self-hosted social media sch… | Postflare → SebarPost |
| nama | …ta deleted. 1. Remove the account in Postflare In Postflare, open Accounts<… | Postflare → SebarPost |
| nama | …. Remove the account in Postflare In Postflare, open Accounts, pick the ac… | Postflare → SebarPost |
| nama | …sions">myaccount.google.com/permissions. Postflare then can no longer use the account; remove i… | Postflare → SebarPost |
| nama | …can no longer use the account; remove it in Postflare (step 1) to delete the data stored here.… | Postflare → SebarPost |
| nama | …ed another way, contact the operator of this Postflare instance. See also the… | Postflare → SebarPost |
