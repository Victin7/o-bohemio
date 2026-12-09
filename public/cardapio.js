/*
  Cardápio do O Bohemio — edite este arquivo para mudar itens e preços.
  Depois de salvar no GitHub, a Vercel publica a nova versão sozinha.

  Cada seção tem:  titulo, grupo (aba no topo), nota (opcional),
                   colunas (opcional, ex.: ["1 pessoa", "2 pessoas"]) e itens.
  Cada item tem:   nome, precos (em reais, na ordem das colunas; null = não tem),
                   desc (opcional), dia (só em "Pratos do dia"),
                   esgotado: true (opcional, para esconder o preço e marcar como esgotado).

  Horários: "dias" usa 0 = domingo, 1 = segunda … 6 = sábado; dia que não aparece = fechado.
*/
window.CARDAPIO = {
  "restaurante": {
    "nome": "O Bohemio",
    "subtitulo": "Bar e Restaurante",
    "telefone": "(11) 2673-6747",
    "telefoneLink": "+551126736747",
    "instagram": "oboemio_tatuape_oficial",
    "endereco": "Rua Francisco Marengo, 1617 · Tatuapé, São Paulo",
    "mapa": "https://www.google.com/maps/search/?api=1&query=Rua+Francisco+Marengo,+1617,+Tatuap%C3%A9,+S%C3%A3o+Paulo",
    "horarios": [
      { "texto": "Segunda a sexta, 7h às 22h", "dias": [1, 2, 3, 4, 5], "abre": "07:00", "fecha": "22:00" },
      { "texto": "Sábado até às 18h", "dias": [6], "abre": "07:00", "fecha": "18:00" }
    ],
    "cartoes": [
      "Pix",
      "Visa",
      "Mastercard",
      "American Express",
      "Elo",
      "Ticket",
      "Sodexo",
      "VR Refeição",
      "Alelo"
    ],
    "avisos": [
      "Proibido fumar neste estabelecimento.",
      "Proibida a venda de bebidas alcoólicas para menores de 18 anos. Se beber, não dirija!"
    ]
  },
  "notasDoDia": {
    "Quarta-feira e sábado": "Acompanham arroz, bisteca, torresmo, couve e farofa."
  },
  "secoes": [
    {
      "titulo": "Matinais",
      "grupo": "Cafés e lanches",
      "itens": [
        {
          "nome": "Café coador (pequeno)",
          "precos": [
            4.5
          ]
        },
        {
          "nome": "Café coador (pingado)",
          "precos": [
            8
          ]
        },
        {
          "nome": "Café expresso (pequeno)",
          "precos": [
            7.5
          ]
        },
        {
          "nome": "Café expresso (médio)",
          "precos": [
            9
          ]
        },
        {
          "nome": "Cappuccino",
          "precos": [
            10
          ]
        },
        {
          "nome": "Chocolate quente",
          "precos": [
            6.5
          ]
        },
        {
          "nome": "Chocolate batido",
          "precos": [
            11
          ]
        },
        {
          "nome": "Leite (copo)",
          "precos": [
            4.5
          ]
        },
        {
          "nome": "Pão com manteiga",
          "precos": [
            5.5
          ]
        },
        {
          "nome": "Pão com requeijão",
          "precos": [
            8
          ]
        },
        {
          "nome": "Pão de queijo",
          "precos": [
            8
          ]
        },
        {
          "nome": "Pão com ovo",
          "precos": [
            9.5
          ]
        }
      ]
    },
    {
      "titulo": "Salgados",
      "grupo": "Cafés e lanches",
      "itens": [
        {
          "nome": "Coxinha",
          "precos": [
            8
          ]
        },
        {
          "nome": "Esfiha",
          "precos": [
            8
          ]
        },
        {
          "nome": "Croissant",
          "precos": [
            8
          ]
        },
        {
          "nome": "Bauruzinho",
          "precos": [
            8
          ]
        },
        {
          "nome": "Pão de batata",
          "precos": [
            8
          ]
        },
        {
          "nome": "Rissoles",
          "precos": [
            8
          ]
        },
        {
          "nome": "Hamburgão",
          "precos": [
            8
          ]
        }
      ]
    },
    {
      "titulo": "Tapiocas",
      "grupo": "Cafés e lanches",
      "itens": [
        {
          "nome": "Tapioca de manteiga",
          "precos": [
            14
          ]
        },
        {
          "nome": "Tapioca de requeijão",
          "precos": [
            16
          ]
        },
        {
          "nome": "Tapioca de presunto e queijo",
          "precos": [
            19
          ]
        },
        {
          "nome": "Tapioca de queijo",
          "precos": [
            19
          ]
        },
        {
          "nome": "Tapioca de frango com requeijão",
          "precos": [
            20
          ]
        },
        {
          "nome": "Tapioca de calabresa",
          "precos": [
            19
          ]
        },
        {
          "nome": "Tapioca bauru",
          "precos": [
            19
          ]
        },
        {
          "nome": "Tapioca de queijo minas",
          "precos": [
            21
          ]
        },
        {
          "nome": "Tapioca de queijo minas com peito de peru",
          "precos": [
            22
          ]
        },
        {
          "nome": "Tapioca de Nutella",
          "precos": [
            22
          ]
        }
      ]
    },
    {
      "titulo": "Pastéis",
      "grupo": "Cafés e lanches",
      "nota": "Fritos na hora.",
      "itens": [
        {
          "nome": "Pastel de carne",
          "precos": [
            15
          ]
        },
        {
          "nome": "Pastel de queijo",
          "precos": [
            15
          ]
        },
        {
          "nome": "Pastel de pizza",
          "precos": [
            15
          ]
        },
        {
          "nome": "Pastel de bauru",
          "precos": [
            15
          ]
        },
        {
          "nome": "Pastel de calabresa",
          "precos": [
            15
          ]
        },
        {
          "nome": "Pastel de frango com catupiry",
          "precos": [
            16
          ]
        },
        {
          "nome": "Pastel de carne com queijo",
          "precos": [
            16
          ]
        },
        {
          "nome": "Pastel de calabresa com queijo",
          "precos": [
            16
          ]
        },
        {
          "nome": "Pastel especial (3 sabores)",
          "precos": [
            19
          ]
        }
      ]
    },
    {
      "titulo": "Pratos do dia",
      "grupo": "Pratos",
      "colunas": [
        "1 pessoa",
        "2 pessoas"
      ],
      "itens": [
        {
          "nome": "Virado à paulista",
          "precos": [
            50,
            95
          ],
          "dia": "Segunda-feira"
        },
        {
          "nome": "Strogonoff de carne",
          "precos": [
            48,
            90
          ],
          "dia": "Segunda-feira"
        },
        {
          "nome": "Panqueca de carne",
          "precos": [
            48,
            90
          ],
          "dia": "Terça-feira"
        },
        {
          "nome": "Panqueca de frango com catupiry",
          "precos": [
            48,
            90
          ],
          "dia": "Terça-feira"
        },
        {
          "nome": "Bife à rolê",
          "precos": [
            48,
            90
          ],
          "dia": "Terça-feira"
        },
        {
          "nome": "Feijoada pequena",
          "precos": [
            64
          ],
          "dia": "Quarta-feira e sábado"
        },
        {
          "nome": "Feijoada média",
          "precos": [
            100
          ],
          "dia": "Quarta-feira e sábado"
        },
        {
          "nome": "Feijoada grande",
          "precos": [
            142
          ],
          "dia": "Quarta-feira e sábado"
        },
        {
          "nome": "Lasanha à bolonhesa",
          "precos": [
            50,
            93
          ],
          "dia": "Quinta-feira"
        },
        {
          "nome": "Macarronada à bolonhesa",
          "precos": [
            48,
            90
          ],
          "dia": "Quinta-feira",
          "desc": "Escolha o acompanhamento: frango assado, frango ao molho, calabresa, picadinho, costela ou filé de frango."
        },
        {
          "nome": "Filé de peixe ao molho de camarão",
          "precos": [
            52,
            98
          ],
          "dia": "Sexta-feira"
        },
        {
          "nome": "Salmão",
          "precos": [
            68,
            124
          ],
          "dia": "Sexta-feira"
        },
        {
          "nome": "Rabada",
          "precos": [
            52,
            98
          ],
          "dia": "Sexta-feira"
        }
      ]
    },
    {
      "titulo": "Pratos feitos",
      "grupo": "Pratos",
      "nota": "Acompanham arroz, feijão, farofa, fritas ou salada. Embalagem para viagem: + R$ 1,50.",
      "itens": [
        {
          "nome": "PF de calabresa",
          "precos": [
            28
          ]
        },
        {
          "nome": "PF de frango assado",
          "precos": [
            28
          ]
        },
        {
          "nome": "PF de frango ao molho",
          "precos": [
            28
          ]
        },
        {
          "nome": "PF de costela",
          "precos": [
            28
          ]
        },
        {
          "nome": "PF de picadinho",
          "precos": [
            28
          ]
        },
        {
          "nome": "PF de bisteca",
          "precos": [
            28
          ]
        },
        {
          "nome": "PF de bife",
          "precos": [
            33
          ]
        },
        {
          "nome": "PF de filé de frango",
          "precos": [
            33
          ]
        }
      ]
    },
    {
      "titulo": "Executivos",
      "grupo": "Pratos",
      "nota": "Acompanham arroz, feijão, farofa, fritas e salada.",
      "colunas": [
        "1 pessoa",
        "2 pessoas"
      ],
      "itens": [
        {
          "nome": "Contrafilé",
          "precos": [
            65,
            110
          ]
        },
        {
          "nome": "Contrafilé à cavalo",
          "precos": [
            70,
            120
          ]
        },
        {
          "nome": "Filé mignon grelhado",
          "precos": [
            70,
            126
          ]
        },
        {
          "nome": "Filé de frango com creme de milho",
          "precos": [
            60,
            102
          ]
        },
        {
          "nome": "Fígado",
          "precos": [
            41,
            74
          ]
        },
        {
          "nome": "Salmão grelhado",
          "precos": [
            68,
            124
          ]
        },
        {
          "nome": "Picanha",
          "precos": [
            78,
            140
          ]
        },
        {
          "nome": "Filé mignon à cubana",
          "precos": [
            null,
            145
          ]
        }
      ]
    },
    {
      "titulo": "À milanesa",
      "grupo": "Pratos",
      "nota": "Acompanham arroz, feijão, farofa, fritas e salada.",
      "colunas": [
        "1 pessoa",
        "2 pessoas"
      ],
      "itens": [
        {
          "nome": "Bife à milanesa (contrafilé)",
          "precos": [
            54,
            99
          ]
        },
        {
          "nome": "Filé de frango à milanesa",
          "precos": [
            54,
            99
          ]
        },
        {
          "nome": "Filé mignon à milanesa",
          "precos": [
            71,
            128
          ]
        }
      ]
    },
    {
      "titulo": "À parmegiana",
      "grupo": "Pratos",
      "nota": "Acompanham arroz, feijão, farofa, fritas e salada. Adicione catupiry por + R$ 20,00.",
      "colunas": [
        "1 pessoa",
        "2 pessoas"
      ],
      "itens": [
        {
          "nome": "Bife à parmegiana (contrafilé)",
          "precos": [
            66,
            118
          ]
        },
        {
          "nome": "Filé mignon à parmegiana",
          "precos": [
            77,
            136
          ]
        },
        {
          "nome": "Filé de frango à parmegiana",
          "precos": [
            66,
            118
          ]
        }
      ]
    },
    {
      "titulo": "Comercial",
      "grupo": "Pratos",
      "nota": "Acompanham arroz, feijão, farofa, fritas e salada. Mistura extra: 60% do valor do prato.",
      "colunas": [
        "1 pessoa",
        "2 pessoas"
      ],
      "itens": [
        {
          "nome": "Comercial de bife",
          "precos": [
            42,
            80
          ]
        },
        {
          "nome": "Comercial de filé de frango",
          "precos": [
            42,
            80
          ]
        },
        {
          "nome": "Comercial de calabresa (fresca ou defumada)",
          "precos": [
            33,
            60
          ]
        },
        {
          "nome": "Comercial de frango assado",
          "precos": [
            33,
            60
          ]
        },
        {
          "nome": "Comercial de frango ao molho",
          "precos": [
            33,
            60
          ]
        },
        {
          "nome": "Comercial de costela",
          "precos": [
            33,
            60
          ]
        },
        {
          "nome": "Comercial de picadinho",
          "precos": [
            33,
            60
          ]
        },
        {
          "nome": "Comercial de bisteca",
          "precos": [
            33,
            60
          ]
        }
      ]
    },
    {
      "titulo": "Omeletes",
      "grupo": "Pratos",
      "nota": "Acompanham arroz, feijão, fritas, salada e farofa.",
      "itens": [
        {
          "nome": "Omelete completo",
          "precos": [
            56
          ],
          "desc": "Presunto, queijo, bacon, ervilha e vinagrete."
        },
        {
          "nome": "Omelete misto",
          "precos": [
            52
          ],
          "desc": "Presunto, queijo e vinagrete."
        },
        {
          "nome": "Omelete de queijo",
          "precos": [
            52
          ],
          "desc": "Queijo e vinagrete."
        },
        {
          "nome": "Omelete light",
          "precos": [
            56
          ],
          "desc": "Peito de peru, queijo branco e vinagrete."
        }
      ]
    },
    {
      "titulo": "Saudável",
      "grupo": "Pratos",
      "itens": [
        {
          "nome": "Filé de frango grelhado com salada",
          "precos": [
            35
          ],
          "desc": "Alface, tomate, cebola, cenoura e beterraba."
        },
        {
          "nome": "Filé mignon grelhado com salada",
          "precos": [
            48
          ],
          "desc": "Alface, tomate, cebola, cenoura e beterraba."
        }
      ]
    },
    {
      "titulo": "Saladas",
      "grupo": "Pratos",
      "itens": [
        {
          "nome": "Salada simples",
          "precos": [
            25
          ],
          "desc": "Alface, tomate, cebola, cenoura, milho, ervilha e beterraba."
        },
        {
          "nome": "Salada com palmito",
          "precos": [
            35
          ],
          "desc": "Palmito, alface e tomate."
        },
        {
          "nome": "Salada tropical",
          "precos": [
            40
          ],
          "desc": "Alface, tomate, queijo minas, abacaxi e melão."
        },
        {
          "nome": "Salada completa",
          "precos": [
            40
          ],
          "desc": "Alface, tomate, cebola, cenoura, beterraba, azeitona, palmito e ovo cozido."
        }
      ]
    },
    {
      "titulo": "Guarnições",
      "grupo": "Pratos",
      "itens": [
        {
          "nome": "Arroz",
          "precos": [
            12
          ]
        },
        {
          "nome": "Feijão",
          "precos": [
            12
          ]
        },
        {
          "nome": "Ovo",
          "precos": [
            5
          ]
        },
        {
          "nome": "Fritas (pequena)",
          "precos": [
            22
          ]
        },
        {
          "nome": "Couve",
          "precos": [
            10
          ]
        },
        {
          "nome": "Salada simples (guarnição)",
          "precos": [
            10
          ]
        },
        {
          "nome": "Farofa",
          "precos": [
            10
          ]
        },
        {
          "nome": "Pão fatiado",
          "precos": [
            4
          ]
        },
        {
          "nome": "Bisteca",
          "precos": [
            16
          ]
        },
        {
          "nome": "Purê",
          "precos": [
            12
          ]
        },
        {
          "nome": "Torresmo (mini)",
          "precos": [
            24
          ]
        },
        {
          "nome": "Torresmo (pequeno)",
          "precos": [
            38
          ]
        },
        {
          "nome": "Torresmo (médio)",
          "precos": [
            55
          ]
        },
        {
          "nome": "Banana à milanesa (4 unidades)",
          "precos": [
            20
          ]
        },
        {
          "nome": "Creme de milho",
          "precos": [
            12
          ]
        },
        {
          "nome": "Adicional de queijo",
          "precos": [
            12
          ]
        },
        {
          "nome": "Adicional de palmito",
          "precos": [
            12
          ]
        }
      ]
    },
    {
      "titulo": "Porções",
      "grupo": "Porções e lanches",
      "colunas": [
        "Meia",
        "Inteira"
      ],
      "itens": [
        {
          "nome": "Mandioca frita",
          "precos": [
            41,
            59
          ]
        },
        {
          "nome": "Fritas",
          "precos": [
            41,
            59
          ]
        },
        {
          "nome": "Fritas com bacon e cheddar",
          "precos": [
            45,
            64
          ]
        },
        {
          "nome": "Calabresa acebolada",
          "precos": [
            45,
            70
          ]
        },
        {
          "nome": "Porção de contrafilé",
          "precos": [
            59,
            82
          ]
        },
        {
          "nome": "Filé mignon com catupiry gratinado",
          "precos": [
            84,
            125
          ]
        },
        {
          "nome": "Porção de filé de frango",
          "precos": [
            51,
            74
          ]
        },
        {
          "nome": "Isca de frango",
          "precos": [
            51,
            74
          ]
        },
        {
          "nome": "Isca de peixe",
          "precos": [
            51,
            74
          ]
        },
        {
          "nome": "Frango à passarinho",
          "precos": [
            54,
            82
          ]
        },
        {
          "nome": "Porção de picanha",
          "precos": [
            84,
            125
          ]
        },
        {
          "nome": "Carne seca com mandioca",
          "precos": [
            69,
            101
          ]
        },
        {
          "nome": "Provolone à milanesa",
          "precos": [
            64,
            86
          ]
        },
        {
          "nome": "Mini pastéis",
          "precos": [
            44,
            66
          ],
          "desc": "Carne e queijo."
        },
        {
          "nome": "Salame",
          "precos": [
            49,
            66
          ]
        },
        {
          "nome": "Trio nordestino",
          "precos": [
            74,
            106
          ],
          "desc": "Carne seca, mandioca e queijo coalho."
        },
        {
          "nome": "Chapa mista",
          "precos": [
            null,
            96
          ],
          "desc": "Carne, frango e calabresa."
        }
      ]
    },
    {
      "titulo": "Lanches tradicionais",
      "grupo": "Porções e lanches",
      "nota": "Adicione fritas por + R$ 10,00.",
      "itens": [
        {
          "nome": "Misto quente",
          "precos": [
            19
          ]
        },
        {
          "nome": "Queijo quente",
          "precos": [
            19
          ]
        },
        {
          "nome": "Bauru",
          "precos": [
            20
          ]
        },
        {
          "nome": "Americano",
          "precos": [
            24
          ]
        },
        {
          "nome": "Queijo branco",
          "precos": [
            22
          ]
        },
        {
          "nome": "Provolone",
          "precos": [
            26
          ]
        },
        {
          "nome": "X-salada",
          "precos": [
            29
          ],
          "desc": "Feito com hambúrguer artesanal."
        },
        {
          "nome": "X-egg",
          "precos": [
            29
          ],
          "desc": "Feito com hambúrguer artesanal."
        },
        {
          "nome": "X-egg salada",
          "precos": [
            32
          ],
          "desc": "Feito com hambúrguer artesanal."
        },
        {
          "nome": "X-bacon",
          "precos": [
            32
          ],
          "desc": "Feito com hambúrguer artesanal."
        },
        {
          "nome": "X-bacon salada",
          "precos": [
            35
          ],
          "desc": "Feito com hambúrguer artesanal."
        },
        {
          "nome": "X-burguer",
          "precos": [
            27
          ],
          "desc": "Feito com hambúrguer artesanal."
        },
        {
          "nome": "X-calabresa",
          "precos": [
            24
          ]
        },
        {
          "nome": "Lanche de calabresa",
          "precos": [
            22
          ]
        },
        {
          "nome": "Lanche de filé de frango",
          "precos": [
            24
          ]
        },
        {
          "nome": "X-filé de frango",
          "precos": [
            27
          ]
        },
        {
          "nome": "X-churrasco",
          "precos": [
            27
          ]
        },
        {
          "nome": "X-churrasco à vinagrete",
          "precos": [
            28
          ]
        },
        {
          "nome": "X-filé mignon",
          "precos": [
            34
          ]
        },
        {
          "nome": "X-tudo",
          "precos": [
            36
          ],
          "desc": "Feito com hambúrguer artesanal."
        }
      ]
    },
    {
      "titulo": "Beirutes",
      "grupo": "Porções e lanches",
      "nota": "Adicione fritas por + R$ 10,00.",
      "itens": [
        {
          "nome": "Beirute de filé de frango",
          "precos": [
            55
          ],
          "desc": "Filé de frango, presunto, queijo, 2 ovos, bacon, maionese e salada."
        },
        {
          "nome": "Beirute de calabresa",
          "precos": [
            55
          ],
          "desc": "Calabresa, presunto, queijo, 2 ovos, bacon, maionese e salada."
        },
        {
          "nome": "Beirute de churrasco",
          "precos": [
            55
          ],
          "desc": "Bife de contrafilé, presunto, queijo, 2 ovos, bacon, maionese e salada."
        },
        {
          "nome": "Beirute de picanha",
          "precos": [
            65
          ],
          "desc": "Picanha, presunto, queijo, 2 ovos, bacon, maionese e salada."
        },
        {
          "nome": "Beirute especial",
          "precos": [
            55
          ],
          "desc": "2 hambúrgueres, presunto, queijo, 2 ovos, bacon, maionese e salada."
        },
        {
          "nome": "Beirute americano",
          "precos": [
            50
          ],
          "desc": "Presunto, queijo, 2 ovos, maionese e salada."
        },
        {
          "nome": "Beirute de filé mignon",
          "precos": [
            65
          ],
          "desc": "Filé mignon, presunto, queijo, 2 ovos, bacon, maionese e salada."
        },
        {
          "nome": "Beirute siciliano",
          "precos": [
            55
          ],
          "desc": "Peito de peru, queijo branco, 2 ovos, maionese e salada."
        }
      ]
    },
    {
      "titulo": "Sobremesas",
      "grupo": "Sobremesas",
      "itens": [
        {
          "nome": "Taça de sorvete",
          "precos": [
            16
          ]
        },
        {
          "nome": "Pudim americano",
          "precos": [
            16
          ]
        },
        {
          "nome": "Petit gâteau",
          "precos": [
            27
          ]
        },
        {
          "nome": "Cocada la creme",
          "precos": [
            27
          ]
        },
        {
          "nome": "Mousse",
          "precos": [
            12
          ]
        }
      ]
    },
    {
      "titulo": "Açaí na tigela",
      "grupo": "Sobremesas",
      "itens": [
        {
          "nome": "Açaí simples",
          "precos": [
            24
          ]
        },
        {
          "nome": "Açaí com frutas",
          "precos": [
            28
          ]
        }
      ]
    },
    {
      "titulo": "Sucos naturais",
      "grupo": "Bebidas",
      "nota": "Sabores: laranja, limão, melancia, abacaxi, melão, coco, morango, maracujá, acerola, manga, caju, goiaba e açaí.",
      "colunas": [
        "Copo",
        "Jarra pq.",
        "Jarra gr."
      ],
      "itens": [
        {
          "nome": "Suco com água",
          "precos": [
            15,
            27,
            45
          ]
        },
        {
          "nome": "Suco com leite",
          "precos": [
            16,
            30,
            47
          ]
        },
        {
          "nome": "Suco 2 sabores",
          "precos": [
            16,
            30,
            47
          ]
        },
        {
          "nome": "Limonada suíça",
          "precos": [
            16,
            30,
            47
          ]
        },
        {
          "nome": "Suco detox",
          "precos": [
            16,
            null,
            null
          ],
          "desc": "Laranja, couve, abacaxi e gengibre."
        }
      ]
    },
    {
      "titulo": "Bebidas diversas",
      "grupo": "Bebidas",
      "itens": [
        {
          "nome": "Água sem gás (500 ml)",
          "precos": [
            6
          ]
        },
        {
          "nome": "Água com gás (500 ml)",
          "precos": [
            7
          ]
        },
        {
          "nome": "H2OH! (sabores)",
          "precos": [
            10
          ]
        },
        {
          "nome": "Refrigerante KS",
          "precos": [
            9
          ]
        },
        {
          "nome": "Refrigerante lata",
          "precos": [
            9
          ]
        },
        {
          "nome": "Refrigerante 600 ml",
          "precos": [
            13
          ]
        },
        {
          "nome": "Refrigerante 1 L",
          "precos": [
            16
          ]
        },
        {
          "nome": "Refrigerante 1,5 L",
          "precos": [
            18
          ]
        },
        {
          "nome": "Refrigerante 2 L",
          "precos": [
            22
          ]
        },
        {
          "nome": "Itubaína 600 ml",
          "precos": [
            10
          ]
        },
        {
          "nome": "Del Valle lata",
          "precos": [
            9
          ]
        },
        {
          "nome": "Toddynho",
          "precos": [
            7
          ]
        },
        {
          "nome": "Gatorade",
          "precos": [
            10
          ]
        },
        {
          "nome": "Red Bull",
          "precos": [
            18
          ]
        },
        {
          "nome": "Água de coco",
          "precos": [
            11
          ]
        },
        {
          "nome": "Chá gelado",
          "precos": [
            10
          ]
        }
      ]
    },
    {
      "titulo": "Cervejas",
      "grupo": "Bebidas",
      "itens": [
        {
          "nome": "Skol 600 ml",
          "precos": [
            14
          ]
        },
        {
          "nome": "Amstel 600 ml",
          "precos": [
            14
          ]
        },
        {
          "nome": "Original 600 ml",
          "precos": [
            19
          ]
        },
        {
          "nome": "Serramalte 600 ml",
          "precos": [
            19
          ]
        },
        {
          "nome": "Heineken 600 ml",
          "precos": [
            22
          ]
        },
        {
          "nome": "Spaten 600 ml",
          "precos": [
            19
          ]
        },
        {
          "nome": "Brahma Duplo Malte 600 ml",
          "precos": [
            16
          ]
        },
        {
          "nome": "Cerveja lata 350 ml",
          "precos": [
            10
          ]
        },
        {
          "nome": "Long neck",
          "precos": [
            13
          ],
          "desc": "Heineken, Budweiser, Spaten ou Malzbier."
        },
        {
          "nome": "Corona",
          "precos": [
            16
          ]
        },
        {
          "nome": "Skol Beats",
          "precos": [
            16
          ]
        },
        {
          "nome": "Smirnoff Ice",
          "precos": [
            16
          ]
        }
      ]
    },
    {
      "titulo": "Caipirinhas",
      "grupo": "Bebidas",
      "nota": "Sabores: limão, morango, caju, kiwi e maracujá.",
      "itens": [
        {
          "nome": "Caipirinha de Seleta",
          "precos": [
            38
          ]
        },
        {
          "nome": "Caipirinha de Steinhaeger",
          "precos": [
            38
          ]
        },
        {
          "nome": "Caipiroska de Smirnoff",
          "precos": [
            38
          ]
        },
        {
          "nome": "Caipirinha de pinga",
          "precos": [
            28
          ]
        },
        {
          "nome": "Caipirinha de saquê",
          "precos": [
            38
          ]
        }
      ]
    },
    {
      "titulo": "Cachaças",
      "grupo": "Bebidas",
      "itens": [
        {
          "nome": "Sagatiba",
          "precos": [
            14
          ]
        },
        {
          "nome": "Seleta",
          "precos": [
            12
          ]
        },
        {
          "nome": "Meia Lua",
          "precos": [
            12
          ]
        },
        {
          "nome": "Boazinha",
          "precos": [
            12
          ]
        },
        {
          "nome": "Salinas",
          "precos": [
            12
          ]
        },
        {
          "nome": "Saliníssima",
          "precos": [
            12
          ]
        },
        {
          "nome": "Asa Minas",
          "precos": [
            12
          ]
        },
        {
          "nome": "Espírito de Minas",
          "precos": [
            20
          ]
        }
      ]
    },
    {
      "titulo": "Destilados",
      "grupo": "Bebidas",
      "itens": [
        {
          "nome": "São Francisco",
          "precos": [
            12
          ]
        },
        {
          "nome": "Ypióca",
          "precos": [
            9
          ]
        },
        {
          "nome": "Dreher",
          "precos": [
            9
          ]
        },
        {
          "nome": "Campari",
          "precos": [
            16
          ]
        },
        {
          "nome": "Domecq",
          "precos": [
            14
          ]
        },
        {
          "nome": "Vodka Smirnoff",
          "precos": [
            13
          ]
        },
        {
          "nome": "Vodka Absolut",
          "precos": [
            25
          ]
        },
        {
          "nome": "Vodka Cîroc",
          "precos": [
            30
          ]
        },
        {
          "nome": "Gin Tanqueray",
          "precos": [
            35
          ]
        },
        {
          "nome": "Aperol",
          "precos": [
            16
          ]
        },
        {
          "nome": "Tequila (shot)",
          "precos": [
            20
          ]
        },
        {
          "nome": "Busca Vida",
          "precos": [
            15
          ]
        },
        {
          "nome": "Gin Seagers",
          "precos": [
            13
          ]
        },
        {
          "nome": "Ballena",
          "precos": [
            25
          ]
        },
        {
          "nome": "Licor 43",
          "precos": [
            25
          ]
        },
        {
          "nome": "Licor 43 Chocolate",
          "precos": [
            30
          ]
        },
        {
          "nome": "Amarula",
          "precos": [
            30
          ]
        },
        {
          "nome": "Martini",
          "precos": [
            13
          ]
        },
        {
          "nome": "Jurupinga",
          "precos": [
            10
          ]
        }
      ]
    },
    {
      "titulo": "Whisky",
      "grupo": "Bebidas",
      "nota": "Dose.",
      "itens": [
        {
          "nome": "Red Label",
          "precos": [
            25
          ]
        },
        {
          "nome": "Black Label",
          "precos": [
            35
          ]
        },
        {
          "nome": "Gold Label",
          "precos": [
            50
          ]
        },
        {
          "nome": "Jack Daniel's",
          "precos": [
            35
          ]
        },
        {
          "nome": "Old Parr",
          "precos": [
            35
          ]
        },
        {
          "nome": "Buchanan's 12 anos",
          "precos": [
            35
          ]
        },
        {
          "nome": "White Horse",
          "precos": [
            25
          ]
        },
        {
          "nome": "Passport",
          "precos": [
            18
          ]
        },
        {
          "nome": "Chivas Regal",
          "precos": [
            35
          ]
        }
      ]
    },
    {
      "titulo": "Vinhos",
      "grupo": "Bebidas",
      "itens": [
        {
          "nome": "Santa Helena (garrafa)",
          "precos": [
            85
          ]
        },
        {
          "nome": "Chilano (garrafa)",
          "precos": [
            85
          ]
        },
        {
          "nome": "Travessias (garrafa)",
          "precos": [
            95
          ]
        },
        {
          "nome": "Casillero del Diablo (garrafa)",
          "precos": [
            110
          ]
        },
        {
          "nome": "Casal Garcia (garrafa)",
          "precos": [
            120
          ]
        },
        {
          "nome": "Taça de vinho da casa",
          "precos": [
            15
          ]
        }
      ]
    },
    {
      "titulo": "Cocktails especiais",
      "grupo": "Bebidas",
      "itens": [
        {
          "nome": "Margarita",
          "precos": [
            35
          ],
          "desc": "Tequila, licor de laranja, suco de limão e sal na borda."
        },
        {
          "nome": "Piña colada",
          "precos": [
            35
          ],
          "desc": "Rum, leite de coco, suco de abacaxi, leite condensado e grenadine."
        },
        {
          "nome": "Moscow mule",
          "precos": [
            38
          ],
          "desc": "Vodka, suco de limão, redução de gengibre, xarope simples e espuma cítrica."
        },
        {
          "nome": "Gin tônica da casa",
          "precos": [
            35
          ],
          "desc": "Gin, suco de tangerina, mel e água tônica."
        },
        {
          "nome": "Aperol spritz",
          "precos": [
            35
          ],
          "desc": "Aperol, espumante, água com gás e lâminas de laranja."
        },
        {
          "nome": "Gin tônica paixão",
          "precos": [
            35
          ],
          "desc": "Gin, frutas vermelhas, xarope de amora e água tônica."
        },
        {
          "nome": "Gin tônica do padre",
          "precos": [
            35
          ],
          "desc": "Gin, maracujá, xarope de tangerina e Red Bull tropical."
        },
        {
          "nome": "Gin tônica vida",
          "precos": [
            35
          ],
          "desc": "Gin, abacaxi, melancia e Red Bull de melancia."
        },
        {
          "nome": "Gin tônica caju",
          "precos": [
            35
          ],
          "desc": "Gin, caju, suco de caju e água tônica."
        },
        {
          "nome": "Caipiroska da casa",
          "precos": [
            35
          ],
          "desc": "Vodka Kawail, caju e limão taiti."
        },
        {
          "nome": "Caipirinha crioula",
          "precos": [
            35
          ],
          "desc": "Cachaça Janaína, limão siciliano, limão taiti, melaço de cana e rapadura."
        },
        {
          "nome": "Brasileirinha",
          "precos": [
            35
          ],
          "desc": "Cachaça, limão, abacaxi e hortelã."
        },
        {
          "nome": "Caipiroska da estação",
          "precos": [
            35
          ],
          "desc": "Vodka Kawail, morango, abacaxi e maracujá."
        },
        {
          "nome": "Espanhola",
          "precos": [
            35
          ],
          "desc": "Vinho tinto, suco de abacaxi e leite condensado."
        },
        {
          "nome": "Negroni",
          "precos": [
            35
          ],
          "desc": "Gin, Campari, vermute e lâmina de laranja."
        }
      ]
    }
  ]
};
