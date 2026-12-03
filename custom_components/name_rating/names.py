"""Katalóg mien: tradičné, netradičné a zahraničné pre Slovensko.

kategórie: trad = tradičné, rare = netradičné / vzácne, foreign = so zahraničným nádychom
pohlavie:  f = ženské, m = mužské, u = oboje (meno sa objaví v oboch zoznamoch)
"""
from __future__ import annotations

_RAW: list[tuple[str, str, str]] = [
    ("f", "trad",
     "Mária, Anna, Katarína, Eva, Zuzana, Alžbeta, Margita, Jana, Helena, Lucia, Veronika, "
     "Martina, Monika, Petra, Barbora, Michaela, Natália, Nikola, Simona, Andrea, Lenka, "
     "Ľubica, Marta, Hana, Dagmar, Viera, Ivana, Silvia, Denisa, Júlia, Terézia, Magdaléna, "
     "Ľudmila, Emília, Ružena, Oľga, Božena, Darina, Gabriela, Renáta, Vladimíra, Blanka, "
     "Dana, Daniela, Iveta, Jaroslava, Klaudia, Soňa, Tatiana, Valéria, Adriana, Alena, "
     "Bianka, Dominika, Kristína, Lívia, Miroslava, Paulína, Radka, Stanislava, Tamara, "
     "Žofia, Zora, Zdenka, Vlasta, Hedviga, Irena, Judita, Ema, Ela, Nela, Sára, Laura, "
     "Viktória, Nina, Tereza, Karolína, Linda, Mirka, Beáta, Patrícia, Mariana, Slávka, "
     "Elena, Eliška, Rebeka, Sabína, Henrieta, Ingrid, Kamila, Kvetoslava, Libuša, Milada, "
     "Perla, Radoslava, Vilma, Zita"),
    ("f", "rare",
     "Alica, Amália, Aneta, Bohdana, Cecília, Dária, Dorota, Estera, Etela, Flóra, "
     "Ľubomíra, Milica, Nadežda, Otília, Rút, Sidónia, Tábita, Aurélia, Rozália, Salome, "
     "Zlatica, Zuzanna, Jasmína, Nadja, Naomi, Noémi, Oľgica, Marína, Melánia, Mirabela, "
     "Rafaela, Radmila, Svetlana, Tália, Vanda, Vesna, Viola, Xénia, Zoja, Anastázia, "
     "Apolónia, Berta, Bronislava, Dobromila, Drahomíra, Danka, Evelína, Ľuboslava, "
     "Mojmíra, Ráchel, Ľudovíta, Svätoslava, Teodóra, Uršuľa, Vieroslava, Žaneta"),
    ("f", "foreign",
     "Isabella, Olívia, Charlotte, Amélia, Chloe, Lilly, Mia, Emma, Sophia, Sofia, Victoria, "
     "Angelika, Adela, Aria, Luna, Vanesa, Natasha, Nicol, Kiara, Zoe, Ariana, Evelyn, Lara, "
     "Nikoleta, Ellie, Leila, Melissa, Samantha, Stella, Scarlett, Ivy, Hailey, Layla, Amy, "
     "Alexandra, Julia, Anabela, Zara, Alma, Mila, Maja, Lea, Lia, Iris, Nora, Ida, "
     "Elizabeth, Sabrina, Jessica, Jennifer, Kristen, Kim, Tiffany, Vivien, Valentína, "
     "Annabel, Eleonóra, Giulia, Lucy, Emily, Grace, Hannah, Sienna, Ayla, Alexa, Penelope, "
     "Gaia, Amira, Selena, Madison, Brianna, Carmen, Bella, Elisabeth, Marlene, Nicole, "
     "Sandra, Tina, Vivienne, Yasmin"),
    ("m", "trad",
     "Ján, Peter, Jozef, Martin, Michal, Marek, Tomáš, Juraj, Ladislav, Miroslav, Pavol, "
     "Štefan, Milan, Roman, Rastislav, Dušan, Ivan, Anton, František, Vladimír, Július, "
     "Karol, Andrej, Matúš, Lukáš, Samuel, Adam, Daniel, Dávid, Filip, Jakub, Patrik, "
     "Richard, Róbert, Viktor, Oliver, Šimon, Alexander, Branislav, Boris, Dominik, Erik, "
     "Eduard, Gabriel, Igor, Ľubomír, Ľuboš, Maroš, Matej, Norbert, Radoslav, Stanislav, "
     "Vojtech, Zoltán, Emil, Gustáv, Henrik, Imrich, Jaroslav, Jaromír, Kamil, Kristián, "
     "Marián, Ondrej, Oskar, Radovan, Slavomír, Tibor, Vincent, Viliam, Vratislav, Rudolf, "
     "Teodor, Ernest, Fedor, Dezider, Eugen, Ľudovít, Maximilián, Mikuláš, Oto, Peter, "
     "Zdenko, Vladislav, Bohumil, Drahoslav, Gejza, Jur, Cyril, Metod, Svetozár, Tadeáš, "
     "Timotej, Tobiáš"),
    ("m", "rare",
     "Alojz, Bohuslav, Bruno, Dalibor, Denis, Hugo, Leo, Lev, Nikolaj, Rafael, Sebastián, "
     "Urban, Valentín, Vavrinec, Žigmund, Svätopluk, Mojmír, Radomír, Ctibor, Bystrík, "
     "Radúz, Bohdan, Bartolomej, Benjamín, Kornel, Leonard, Matias, Noe, Teo, Ambróz, "
     "Arpád, Augustín, Bernard, Blažej, Cedrik, Dionýz, Elemír, Gašpar, Hviezdoslav, "
     "Izidor, Jerguš, Klement, Lazar, Melichar, Method, Pankrác, "
     "Přemysl, Rastislav, Servác, Silvester, Tihomír, Vendelín, Vieroslav, Zvonimír, Ľubor"),
    ("m", "foreign",
     "Liam, Noah, Lucas, Ethan, Jack, Logan, Mason, Elijah, Leonardo, Max, Alex, Nathan, "
     "Theo, Jayden, Kevin, Brian, Patrick, Dylan, Ryan, Jason, Kristofer, Sebastian, "
     "Nicolas, Ricardo, Santiago, Damian, Adrian, Adrián, Arthur, Arnold, Albert, Edgar, "
     "Felix, Gregor, Henry, Hektor, Jonáš, Mathias, Nikolas, Rómeo, Sandro, Tristan, "
     "Xavier, Zachary, Aiden, Carlos, Diego, Enzo, Finn, Gianni, Hunter, Isaac, Jamie, "
     "Kai, Luca, Marco, Mateo, Michael, Milo, Nolan, Oscar, Paul, Rocco, Simon, Tommy, "
     "William, Daniel, Nikita, Ivo, Dorian, Lorenzo, Maxim, Ricky"),
    ("u", "foreign", "Alex, Nikola, Andrea, Sasha, Robin, Dominique"),
]

# meno -> {"gender": f|m|u, "category": trad|rare|foreign}
CATALOG: dict[str, dict[str, str]] = {}
for _gender, _cat, _names in _RAW:
    for _n in (x.strip() for x in _names.split(",")):
        if not _n:
            continue
        if _n in CATALOG:
            if CATALOG[_n]["gender"] != _gender:
                CATALOG[_n]["gender"] = "u"
            continue
        CATALOG[_n] = {"gender": _gender, "category": _cat}
