# AGENTS.md — SQL Cyber Investigation

## 1. Projekti eesmärk ja põhimõtted

- TAK26 õppeprojekt: originaalne SQL Cyber Investigation (Operation: Blackout Protocol).
- Mängija kirjutab SQL-i ise; tulemusi ja andmebaasi muutusi kontrollitakse päris SQLite'i andmete põhjal.
- HTML, CSS, JavaScript ja brauseris töötav SQL.js/SQLite. Tõendusandmed on fiktiivsed. Muutuvad mänguandmed hoitakse tõenditest eraldi.
- Säilita olemasolev toimiv versioon, ingliskeelne mäng ja algajasõbralik õppeprotsess. Ära muuda ülesandega mitteseotud faile.
- Ära lisa hoidlasse paroole, SSH-võtmeid, tokeneid, isikuandmeid ega serveri privaatset konfiguratsiooni.
- Dokumenteeri enne GitHubi loodud versioonid CHANGELOG.md failis ausalt; ära fabritseeri varasemaid commit'e ega kuupäevi.

## 2. Issue ja vastuvõtukriteeriumid

Enne sisulise muudatuse alustamist:
1. Kontrolli olemasolevaid avatud ja suletud issue'sid, sealhulgas sarnaseid kirjeldusi, et vältida duplikaate.
2. Kui sobiv issue juba eksisteerib, kasuta seda. Ära loo dubleerivat issue't.
3. Kui sobivat issue't pole, loo uus GitHubi issue. Seo kogu töö selle numbriga.
4. Kirjelda eesmärki, ulatust ja testitavaid vastuvõtukriteeriume Markdowni märkeruutudena. Iga kriteerium peab olema objektiivselt kontrollitav.
5. Täpsusta ebaselged nõuded projekti omanikuga enne rakendamist.

### Connextra vorm

Issue pealkirjad (sh veaparandused) peavad järgima Connextra kasutajaloo vormi:
- Kasutajana [roll] soovin [eesmärk], et [kasu].
- Inglise keeles: As a [role], I want [goal], so that [benefit].

Näide: As a SQL learner, I want keyword suggestions, so that I can write queries with fewer typing errors.

Veateate puhul kasuta sama Connextra pealkirjavormi ning lisa kirjeldusse:
- millises versioonis ja keskkonnas viga ilmneb;
- kordamise sammud ja vajaduse korral minimaalne SQL-päring;
- oodatud ja tegelik käitumine ning tegelik veateade;
- testitavad vastuvõtukriteeriumid, mis kinnitavad paranduse.

## 3. Tööharud ja kohalikud commit'id

- Enne töö alustamist vaata Git'i staatust ning uuenda main-haru (fast-forward).
- Loo iga issue jaoks eraldi tööharu main-haru pealt, näiteks feature/12-sql-autocomplete või fix/13-query-results.
- Tee arendused tööharus, mitte otse main-harus.
- Koosta sisulised, selgelt kirjeldatud kohalikud commit'id. Ära lisa kõrvalisi faile või tundlikke andmeid.
- Saada tööharu GitHubi ning koosta pull request, mis viitab issue'le, kirjeldab muudatusi, teste ja vastuvõtukriteeriume.
- Võimaluse korral testi nii tavapärast kui ka alternatiivset õiget SQL-lahendust, ekslikke päringuid, edenemist, andmete säilimist ja algseisu taastamist.
- Esita omanikule ülevaade muudatustest ja testidest. Kui test jäi tegemata, ütle seda ausalt.

## 4. Kinnitus, ühendamine ja lõpetamine

- Ära ühenda muudatusi main-harusse enne, kui projekti omanik on muudatused ja vastuvõtukriteeriumid sõnaselgelt kinnitanud.
- Pärast kinnitust ühenda ühe issue muudatused main-harusse ühe commit'ina (squash merge).
- Push'i main GitHubi (või kasuta kinnitatud GitHubi squash merge'i, mis kirjutab ühe commit'i otse kaugrepo main-harusse, ning seejärel uuenda kohalik main).
- Kontrolli, et main-haru sisaldab kinnitatud muudatusi ja on GitHubiga sünkroonis.
- Sulge seotud issue pärast eduka ühendamise ja push'i kontrolli. Lisa issue'sse vajadusel testide tulemused.
- Kustuta lõpetatud tööharu nii lokaalselt kui ka GitHubis (kui see ei sisalda säilitamist vajavat eraldi tööd).
- Ära kasuta force push'i ega kirjuta ümber avaldatud ajalugu.

## 5. Dokumentatsioon ja avaldamine

- Uuenda README.md: mängu otselink, mängujuhend, andmebaasisüsteem ja tegelik versioon, kõigi 18 kohustusliku SQL-võimaluse seos missioonidega.
- Uuenda CHANGELOG.md iga kinnitatud sisulise versioonimuudatuse korral; märgi tegelik seis ja kuupäev.
- Lisa käivitamiseks vajalikud lähtefailid, fiktiivne andmestik, kasutatud komponentide litsentsid ning päriselt tehtud läbimängimise ekraanipildid ja selgitused.
- Enne VPS-is avaldamist kontrolli muudatusi, tee taastatav varukoopia ja küsi omanikult kinnitus. Ära mõjuta teisi veebilehti ega teenuseid.
- Avalik mäng: https://herkiaan.com/sql-games/sql-cyber-investigation/
- Esimene commit on erand: uue hoidla esimeses commit'is peab õpetaja juhendi järgi olema ainult käesolev AGENTS.md. Järgnevad sisulised muudatused läbivad ülaltoodud issue- ja tööharu töövoo.
