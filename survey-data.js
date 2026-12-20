window.SURVEY_DATA = {
  "version": "1.0",
  "title": "ТЕСТОВАЯ АНКЕТА: ручное тестирование",
  "sections": [
    {
      "id": "about",
      "num": "01",
      "label": "О вас",
      "heading": "Давайте познакомимся",
      "lead": "Расскажите о себе как о специалисте. Это поможет представить ваш профессиональный опыт и индивидуальный подход на сайте.",
      "questions": [
        {
          "id": "ABOUT_01",
          "text": "Как указать ваше имя на сайте?",
          "type": "text",
          "required": true,
          "prefill": "ТЕСТОВОЕ предварительное значение",
          "hint": "Так имя появится в заголовке сайта и в подписях.",
          "validate": "shortText"
        },
        {
          "id": "ABOUT_02",
          "text": "Как вы хотели бы представляться на сайте?",
          "type": "text",
          "required": true,
          "prefill": "ТЕСТОВОЕ предварительное значение",
          "hint": "Профессиональная подпись под именем. Формулировку можно изменить.",
          "validate": "shortText"
        },
        {
          "id": "ABOUT_03",
          "text": "В каком городе или регионе вы работаете?",
          "type": "text",
          "required": true,
          "hint": "Можно указать город, регион или несколько городов.",
          "validate": "shortText"
        },
        {
          "id": "ABOUT_04",
          "text": "В каком формате вы готовы работать?",
          "type": "cards",
          "required": true,
          "options": [
            {
              "value": "local",
              "label": "В своём городе"
            },
            {
              "value": "travel",
              "label": "В других городах с выездом"
            },
            {
              "value": "remote",
              "label": "Дистанционно"
            },
            {
              "value": "discuss",
              "label": "Обсудить с разработчиком",
              "exclusive": true,
              "clarify": true
            }
          ]
        },
        {
          "id": "ABOUT_05",
          "text": "Расскажите о вашем образовании и профессиональной квалификации.",
          "type": "textarea",
          "required": false,
          "hint": "Учебные заведения, специальности, дополнительное образование."
        },
        {
          "id": "ABOUT_06",
          "text": "Как давно вы работаете в профессии?",
          "type": "text",
          "required": false,
          "hint": "Можно отдельно указать инженерный и дизайнерский опыт."
        },
        {
          "id": "ABOUT_07",
          "text": "Расскажите о вашем профессиональном пути.",
          "type": "textarea",
          "required": false,
          "hint": "В свободной форме. Готовый текст для сайта не требуется."
        },
        {
          "id": "ABOUT_08",
          "text": "Что отличает ваш подход от подхода других специалистов?",
          "type": "textarea",
          "required": true,
          "hint": "Например: сочетание инженерной точности и художественного мышления. Это подсказка, а не готовый ответ."
        },
        {
          "id": "ABOUT_09",
          "text": "С какими объектами вам особенно интересно работать?",
          "type": "cards",
          "required": false,
          "options": [
            {
              "value": "apartments",
              "label": "Квартиры"
            },
            {
              "value": "houses",
              "label": "Частные дома"
            },
            {
              "value": "public",
              "label": "Общественные пространства"
            },
            {
              "value": "commercial",
              "label": "Коммерческие помещения"
            },
            {
              "value": "other",
              "label": "Другое",
              "other": true
            },
            {
              "value": "undecided",
              "label": "Пока не определилась",
              "exclusive": true,
              "clarify": true
            }
          ]
        },
        {
          "id": "ABOUT_10",
          "text": "Есть ли профессиональные достижения, которыми вы хотели бы поделиться?",
          "type": "textarea",
          "required": false,
          "hint": "Сертификаты, публикации, конкурсы, выставки, участие в сообществах."
        }
      ]
    },
    {
      "id": "services",
      "num": "02",
      "label": "Услуги",
      "heading": "Ваши направления работы",
      "lead": "Определим, какие услуги стоит представить на сайте и с какими заказчиками вы хотите работать.",
      "questions": [
        {
          "id": "SERVICE_01",
          "text": "Какие услуги вы предлагаете сейчас?",
          "type": "cards",
          "required": true,
          "hint": "Наличие работ не означает, что направление уже является действующей услугой. Ничего не отмечено заранее.",
          "options": [
            {
              "value": "planning",
              "label": "Планировочные решения"
            },
            {
              "value": "volume-planning",
              "label": "Объёмно-планировочные решения"
            },
            {
              "value": "interior",
              "label": "Дизайн-проекты интерьеров"
            },
            {
              "value": "exteriors",
              "label": "Разработка экстерьеров частных домов"
            },
            {
              "value": "visualizations",
              "label": "Визуализации"
            },
            {
              "value": "consultations",
              "label": "Консультации"
            },
            {
              "value": "other",
              "label": "Другое",
              "other": true
            },
            {
              "value": "discuss",
              "label": "Обсудить с разработчиком",
              "exclusive": true,
              "clarify": true
            }
          ]
        },
        {
          "id": "SERVICE_02",
          "text": "Какие направления вы хотите развивать в первую очередь?",
          "type": "cards",
          "required": true,
          "options": [
            {
              "value": "planning",
              "label": "Планировочные решения"
            },
            {
              "value": "volume-planning",
              "label": "Объёмно-планировочные решения"
            },
            {
              "value": "interior",
              "label": "Дизайн-проекты интерьеров"
            },
            {
              "value": "exteriors",
              "label": "Разработка экстерьеров частных домов"
            },
            {
              "value": "visualizations",
              "label": "Визуализации"
            },
            {
              "value": "consultations",
              "label": "Консультации"
            },
            {
              "value": "other",
              "label": "Другое",
              "other": true
            },
            {
              "value": "undecided",
              "label": "Пока не определилась",
              "exclusive": true,
              "clarify": true
            }
          ]
        },
        {
          "id": "SERVICE_03",
          "text": "Кто ваш желаемый заказчик?",
          "type": "cards",
          "required": true,
          "options": [
            {
              "value": "apartment-owners",
              "label": "Владельцы квартир"
            },
            {
              "value": "house-owners",
              "label": "Владельцы частных домов"
            },
            {
              "value": "entrepreneurs",
              "label": "Предприниматели"
            },
            {
              "value": "architects",
              "label": "Архитекторы и дизайнеры"
            },
            {
              "value": "construction",
              "label": "Строительные компании"
            },
            {
              "value": "other",
              "label": "Другое",
              "other": true
            },
            {
              "value": "undecided",
              "label": "Пока не определилась",
              "exclusive": true,
              "clarify": true
            }
          ]
        },
        {
          "id": "SERVICE_04",
          "text": "Что входит в каждую из выбранных услуг?",
          "type": "repeat",
          "required": false,
          "hint": "Для каждой услуги: название, состав работ, результат для клиента, особенности и ограничения. Можно предоставить ссылку на существующее описание.",
          "addLabel": "Добавить услугу",
          "itemLabel": "Услуга",
          "itemTitleField": "name",
          "collapsible": true,
          "fields": [
            {
              "key": "name",
              "label": "Название услуги",
              "type": "text"
            },
            {
              "key": "scope",
              "label": "Состав работ",
              "type": "textarea"
            },
            {
              "key": "result",
              "label": "Результат для клиента",
              "type": "textarea"
            },
            {
              "key": "notes",
              "label": "Особенности и ограничения",
              "type": "textarea"
            },
            {
              "key": "link",
              "label": "Ссылка на описание",
              "type": "url"
            }
          ]
        },
        {
          "id": "SERVICE_05",
          "text": "Как обычно строится работа с заказчиком?",
          "type": "textarea",
          "required": false,
          "hint": "От первого обращения до передачи результата."
        },
        {
          "id": "SERVICE_06",
          "text": "Хотите ли вы указывать стоимость услуг на сайте?",
          "type": "radio",
          "required": true,
          "options": [
            {
              "value": "fixed",
              "label": "Да, фиксированные цены"
            },
            {
              "value": "from",
              "label": "Цены «от»"
            },
            {
              "value": "individual",
              "label": "Индивидуальный расчёт"
            },
            {
              "value": "none",
              "label": "Без цен"
            },
            {
              "value": "discuss",
              "label": "Обсудить с разработчиком",
              "clarify": true
            }
          ]
        },
        {
          "id": "SERVICE_07",
          "text": "Какие цены или условия расчёта можно опубликовать?",
          "type": "textarea",
          "required": false,
          "hint": "Готовый прайс не нужен. Достаточно ориентиров и принципов расчёта.",
          "showIf": {
            "q": "SERVICE_06",
            "in": [
              "fixed",
              "from",
              "individual"
            ]
          }
        },
        {
          "id": "SERVICE_08",
          "text": "Есть ли работы или услуги, которые вы не хотите рекламировать?",
          "type": "textarea",
          "required": false
        }
      ]
    },
    {
      "id": "portfolio",
      "num": "03",
      "label": "Портфолио",
      "heading": "Ваши проекты",
      "lead": "Вы уже рассказывали, что у вас накопились работы разных направлений. Предлагаю сначала определить их категории, а затем выбрать проекты для публикации.",
      "questions": [
        {
          "id": "PORT_01",
          "text": "Какие категории работ есть в вашем архиве?",
          "type": "cards",
          "required": true,
          "prefill": [
            "planning",
            "volume-planning"
          ],
          "options": [
            {
              "value": "planning",
              "label": "Планировочные решения (ПР)"
            },
            {
              "value": "volume-planning",
              "label": "Объёмно-планировочные решения"
            },
            {
              "value": "interior",
              "label": "Дизайн-проекты интерьеров"
            },
            {
              "value": "exteriors",
              "label": "Экстерьеры частных домов"
            },
            {
              "value": "visualizations",
              "label": "Визуализации"
            },
            {
              "value": "other",
              "label": "Другое",
              "other": true
            }
          ]
        },
        {
          "id": "PORT_02",
          "text": "Какие категории вы хотите показать на сайте?",
          "type": "cards",
          "required": true,
          "hint": "Выбор из архива не переносится автоматически: подтвердите, что действительно стоит показывать.",
          "options": [
            {
              "value": "planning",
              "label": "Планировочные решения (ПР)"
            },
            {
              "value": "volume-planning",
              "label": "Объёмно-планировочные решения"
            },
            {
              "value": "interior",
              "label": "Дизайн-проекты интерьеров"
            },
            {
              "value": "exteriors",
              "label": "Экстерьеры частных домов"
            },
            {
              "value": "visualizations",
              "label": "Визуализации"
            },
            {
              "value": "other",
              "label": "Другое",
              "other": true
            },
            {
              "value": "discuss",
              "label": "Обсудить с разработчиком",
              "exclusive": true,
              "clarify": true
            }
          ]
        },
        {
          "id": "PORT_03",
          "text": "Сколько проектов примерно есть в каждой категории?",
          "type": "repeat",
          "required": false,
          "addLabel": "Добавить категорию",
          "itemLabel": "Категория",
          "itemTitleField": "category",
          "collapsible": true,
          "fields": [
            {
              "key": "category",
              "label": "Категория",
              "type": "text"
            },
            {
              "key": "count",
              "label": "Примерное количество",
              "type": "text",
              "hint": "Допустимо «Пока не подсчитала»."
            },
            {
              "key": "comment",
              "label": "Комментарий",
              "type": "textarea"
            }
          ]
        },
        {
          "id": "PORT_04",
          "text": "Какие проекты лучше всего отражают ваш профессиональный уровень?",
          "type": "textarea",
          "required": false,
          "hint": "Названия, короткие описания или ссылки."
        },
        {
          "id": "PORT_05",
          "text": "Какие стадии проектов вы готовы показывать?",
          "type": "cards",
          "required": true,
          "options": [
            {
              "value": "realized",
              "label": "Реализованные объекты"
            },
            {
              "value": "completed",
              "label": "Завершённые проекты без реализации"
            },
            {
              "value": "in-progress",
              "label": "Проекты в работе"
            },
            {
              "value": "concepts",
              "label": "Концепции и эскизы"
            },
            {
              "value": "study",
              "label": "Учебные или конкурсные работы с пометкой"
            },
            {
              "value": "discuss",
              "label": "Обсудить с разработчиком",
              "exclusive": true,
              "clarify": true
            }
          ]
        },
        {
          "id": "PORT_06",
          "text": "Как удобнее организовать портфолио?",
          "type": "radio",
          "required": true,
          "options": [
            {
              "value": "directions",
              "label": "По направлениям"
            },
            {
              "value": "object-types",
              "label": "По типам объектов"
            },
            {
              "value": "projects",
              "label": "По отдельным проектам"
            },
            {
              "value": "combined",
              "label": "Комбинированно"
            },
            {
              "value": "trust",
              "label": "Доверяю предложению разработчика"
            }
          ]
        },
        {
          "id": "PORT_07",
          "text": "Хотите ли вы добавить информацию о конкретных проектах уже сейчас?",
          "type": "radio",
          "required": false,
          "options": [
            {
              "value": "yes",
              "label": "Да"
            },
            {
              "value": "later",
              "label": "Позже"
            },
            {
              "value": "help",
              "label": "Нужна помощь в систематизации"
            }
          ]
        },
        {
          "id": "PORT_08",
          "text": "Есть ли ограничения на публикацию ваших работ?",
          "type": "textarea",
          "required": true,
          "hint": "Авторские права, согласие клиентов, конфиденциальность, адреса, совместное авторство. Допустимо «Уточню по каждому проекту»."
        },
        {
          "id": "PORT_PROJECT",
          "text": "Карточки проектов",
          "type": "repeat",
          "variant": "project",
          "required": false,
          "hint": "Необязательно на первом заполнении. Проекты можно передать позднее общей папкой. Обязательно только рабочее название.",
          "addLabel": "Добавить проект",
          "itemLabel": "Проект",
          "itemTitleField": "name",
          "collapsible": true,
          "showIf": {
            "q": "PORT_07",
            "in": [
              "yes"
            ]
          },
          "fields": [
            {
              "key": "name",
              "label": "Название или рабочее обозначение проекта",
              "type": "text",
              "required": true
            },
            {
              "key": "category",
              "label": "Категория проекта",
              "type": "select",
              "options": [
                {
                  "value": "planning",
                  "label": "Планировочные решения"
                },
                {
                  "value": "volume-planning",
                  "label": "Объёмно-планировочные решения"
                },
                {
                  "value": "interior",
                  "label": "Дизайн-проект интерьера"
                },
                {
                  "value": "exteriors",
                  "label": "Экстерьер частного дома"
                },
                {
                  "value": "visualizations",
                  "label": "Визуализации"
                },
                {
                  "value": "other",
                  "label": "Другое"
                }
              ]
            },
            {
              "key": "categoryOther",
              "label": "Уточните категорию",
              "type": "text",
              "showIfField": {
                "key": "category",
                "equals": "other"
              }
            },
            {
              "key": "object",
              "label": "Тип объекта",
              "type": "text"
            },
            {
              "key": "area",
              "label": "Площадь, м² (если применимо)",
              "type": "text"
            },
            {
              "key": "location",
              "label": "Город или регион (без частного адреса)",
              "type": "text"
            },
            {
              "key": "year",
              "label": "Год проекта",
              "type": "text"
            },
            {
              "key": "stage",
              "label": "Стадия готовности",
              "type": "select",
              "options": [
                {
                  "value": "realized",
                  "label": "Реализован"
                },
                {
                  "value": "completed",
                  "label": "Завершён без реализации"
                },
                {
                  "value": "in-progress",
                  "label": "В работе"
                },
                {
                  "value": "concept",
                  "label": "Концепция или эскиз"
                },
                {
                  "value": "study",
                  "label": "Учебная или конкурсная работа"
                }
              ]
            },
            {
              "key": "task",
              "label": "Какая задача стояла перед вами?",
              "type": "textarea"
            },
            {
              "key": "solution",
              "label": "Какие решения вы предложили?",
              "type": "textarea"
            },
            {
              "key": "role",
              "label": "Какова ваша роль и кто ещё участвовал?",
              "type": "textarea"
            },
            {
              "key": "materials",
              "label": "Какие материалы есть?",
              "type": "checkbox",
              "options": [
                {
                  "value": "plans",
                  "label": "Планы"
                },
                {
                  "value": "drawings",
                  "label": "Чертежи"
                },
                {
                  "value": "collages",
                  "label": "Коллажи"
                },
                {
                  "value": "sketches",
                  "label": "Эскизы"
                },
                {
                  "value": "visualizations",
                  "label": "Визуализации"
                },
                {
                  "value": "photos",
                  "label": "Фото реализации"
                },
                {
                  "value": "other",
                  "label": "Другое",
                  "other": true
                }
              ]
            },
            {
              "key": "link",
              "label": "Ссылка на папку проекта",
              "type": "url"
            },
            {
              "key": "permission",
              "label": "Можно ли публиковать материалы?",
              "type": "select",
              "options": [
                {
                  "value": "yes",
                  "label": "Да"
                },
                {
                  "value": "partly",
                  "label": "Частично"
                },
                {
                  "value": "approval",
                  "label": "Требуется согласование"
                },
                {
                  "value": "no",
                  "label": "Нет"
                }
              ]
            },
            {
              "key": "notes",
              "label": "Дополнительные комментарии",
              "type": "textarea"
            }
          ]
        }
      ]
    },
    {
      "id": "style",
      "num": "04",
      "label": "Визуальный стиль",
      "heading": "Характер вашего сайта",
      "lead": "В нашем разговоре уже обозначилось интересное направление — Баухаус, конструктивизм, графичность и сложные оттенки. Уточним, что из этого важно сохранить именно в будущем сайте.",
      "questions": [
        {
          "id": "STYLE_01",
          "text": "Какие стилистические направления вам близки?",
          "type": "cards",
          "required": true,
          "prefill": [
            "bauhaus",
            "constructivism"
          ],
          "options": [
            {
              "value": "bauhaus",
              "label": "Баухаус"
            },
            {
              "value": "constructivism",
              "label": "Конструктивизм"
            },
            {
              "value": "industrial",
              "label": "Индустриальная эстетика"
            },
            {
              "value": "minimalism",
              "label": "Архитектурный минимализм"
            },
            {
              "value": "other",
              "label": "Другое",
              "other": true
            },
            {
              "value": "discuss",
              "label": "Обсудить с разработчиком",
              "exclusive": true,
              "clarify": true
            }
          ]
        },
        {
          "id": "STYLE_02",
          "text": "Какие ассоциации должен вызывать сайт?",
          "type": "textarea",
          "required": true,
          "prefill": "ТЕСТОВОЕ предварительное значение"
        },
        {
          "id": "STYLE_03",
          "text": "Какие цвета и сочетания вам нравятся?",
          "type": "textarea",
          "required": false,
          "prefill": "ТЕСТОВОЕ предварительное значение"
        },
        {
          "id": "STYLE_PALETTE_BASIS",
          "text": "Как вы относитесь к визуальному оформлению этой анкеты как возможной основе будущего сайта?",
          "type": "radio",
          "required": true,
          "note": "Оформление анкеты вдохновлено Баухаусом и конструктивизмом. Сходство оформления не означает автоматического согласования дизайна будущего сайта.",
          "options": [
            {
              "value": "basis",
              "label": "Нравится, можно взять за основу"
            },
            {
              "value": "parts",
              "label": "Нравятся отдельные элементы"
            },
            {
              "value": "no",
              "label": "Нет, хочу другой подход"
            },
            {
              "value": "undecided",
              "label": "Пока не определилась"
            },
            {
              "value": "discuss",
              "label": "Обсудить с разработчиком",
              "clarify": true
            }
          ]
        },
        {
          "id": "STYLE_COLORS",
          "text": "Отметьте оттенки, которые вам откликаются",
          "type": "colors",
          "required": false,
          "note": "Это возможные варианты, а не утверждённая палитра вашего сайта. Можно выбрать несколько оттенков, а можно доверить подбор разработчику.",
          "groups": [
            {
              "id": "base",
              "label": "Основные и фоновые"
            },
            {
              "id": "natural",
              "label": "Архитектурные и природные"
            },
            {
              "id": "accent",
              "label": "Выразительные акцентные"
            }
          ],
          "options": [
            {
              "value": "milk",
              "label": "Молочный",
              "hex": "#F2EDE4",
              "group": "base"
            },
            {
              "value": "mineral",
              "label": "Минеральный светлый",
              "hex": "#E5E3DA",
              "group": "base"
            },
            {
              "value": "warm-concrete",
              "label": "Тёплый бетон",
              "hex": "#D6CBBE",
              "group": "base"
            },
            {
              "value": "greige",
              "label": "Грейдж",
              "hex": "#B8AEA0",
              "group": "base"
            },
            {
              "value": "concrete",
              "label": "Бетонный серый",
              "hex": "#A7A9A5",
              "group": "base"
            },
            {
              "value": "graphite",
              "label": "Графит",
              "hex": "#293238",
              "group": "base"
            },
            {
              "value": "petrol",
              "label": "Петроль",
              "hex": "#41656A",
              "group": "natural"
            },
            {
              "value": "steel-blue",
              "label": "Стальной синий",
              "hex": "#526C7D",
              "group": "natural"
            },
            {
              "value": "blue-graphite",
              "label": "Сине-графитовый",
              "hex": "#344653",
              "group": "natural"
            },
            {
              "value": "olive-gray",
              "label": "Оливково-серый",
              "hex": "#737B64",
              "group": "natural"
            },
            {
              "value": "deep-green",
              "label": "Глубокий зелёный",
              "hex": "#35564C",
              "group": "natural"
            },
            {
              "value": "dark-taupe",
              "label": "Тёмный тауп",
              "hex": "#625B54",
              "group": "natural"
            },
            {
              "value": "rust",
              "label": "Красно-коричневый",
              "hex": "#934B3B",
              "group": "accent"
            },
            {
              "value": "terracotta",
              "label": "Терракотовый",
              "hex": "#B45532",
              "group": "accent"
            },
            {
              "value": "ochre",
              "label": "Приглушённая охра",
              "hex": "#B49A58",
              "group": "accent"
            },
            {
              "value": "patina-copper",
              "label": "Патинированная медь",
              "hex": "#A47758",
              "group": "accent"
            },
            {
              "value": "wine",
              "label": "Винный",
              "hex": "#693B46",
              "group": "accent"
            },
            {
              "value": "smoky-violet",
              "label": "Дымчатый фиолетовый",
              "hex": "#514B70",
              "group": "accent"
            },
            {
              "value": "other",
              "label": "Предпочитаю другие оттенки"
            },
            {
              "value": "undecided",
              "label": "Пока не определилась",
              "exclusive": true
            },
            {
              "value": "trust",
              "label": "Доверяю подбор палитры разработчику",
              "exclusive": true
            }
          ]
        },
        {
          "id": "STYLE_COLORS_CUSTOM",
          "text": "Свои оттенки и комментарии",
          "type": "textarea",
          "required": false,
          "hint": "Названия, HEX или примеры. Можно добавить ссылки на референсы текстом.",
          "showIf": {
            "q": "STYLE_COLORS",
            "in": [
              "other"
            ]
          }
        },
        {
          "id": "STYLE_COLORS_REF",
          "text": "Ссылка на референсы (Pinterest, Behance, облачная папка)",
          "type": "url",
          "required": false,
          "validate": "url",
          "hint": "Необязательно. Достаточно открытого доступа или доступа разработчику."
        },
        {
          "id": "STYLE_04",
          "text": "Каких визуальных решений следует избегать?",
          "type": "textarea",
          "required": true,
          "prefill": "ТЕСТОВОЕ предварительное значение"
        },
        {
          "id": "STYLE_05",
          "text": "Есть ли у вас готовый логотип или фирменный стиль?",
          "type": "radio",
          "required": true,
          "prefill": "have-style",
          "options": [
            {
              "value": "have-style",
              "label": "Есть утверждённый стиль"
            },
            {
              "value": "have-parts",
              "label": "Есть отдельные наработки"
            },
            {
              "value": "none",
              "label": "Нет"
            },
            {
              "value": "discuss",
              "label": "Требуется обсуждение",
              "clarify": true
            }
          ]
        },
        {
          "id": "STYLE_06",
          "text": "Что вам нравится в существующих визитках, а что хотелось бы изменить?",
          "type": "textarea",
          "required": false,
          "prefill": "ТЕСТОВОЕ предварительное значение",
          "showIf": {
            "q": "STYLE_05",
            "in": [
              "have-style",
              "have-parts"
            ]
          }
        },
        {
          "id": "STYLE_07",
          "text": "Пришлите ссылку на макеты визиток и другие визуальные материалы.",
          "type": "url",
          "required": false,
          "hint": "Облачная папка с доступом для разработчика.",
          "showIf": {
            "q": "STYLE_05",
            "in": [
              "have-style",
              "have-parts"
            ]
          }
        },
        {
          "id": "STYLE_08",
          "text": "Есть ли сайты, постеры, бренды или шрифты, которые вам особенно нравятся?",
          "type": "repeat",
          "required": false,
          "addLabel": "Добавить референс",
          "itemLabel": "Референс",
          "itemTitleField": "name",
          "collapsible": true,
          "fields": [
            {
              "key": "name",
              "label": "Ссылка или название",
              "type": "text"
            },
            {
              "key": "likes",
              "label": "Что именно нравится",
              "type": "textarea"
            }
          ]
        },
        {
          "id": "STYLE_09",
          "text": "Насколько свободно можно интерпретировать ваши предпочтения?",
          "type": "radio",
          "required": true,
          "options": [
            {
              "value": "follow",
              "label": "Следовать существующим материалам"
            },
            {
              "value": "concepts",
              "label": "Предложить несколько концепций"
            },
            {
              "value": "trust",
              "label": "Доверяю разработчику с последующим согласованием"
            },
            {
              "value": "discuss",
              "label": "Обсудить",
              "clarify": true
            }
          ]
        }
      ]
    },
    {
      "id": "materials",
      "num": "05",
      "label": "Материалы и контент",
      "heading": "Собираем материалы",
      "lead": "Не нужно специально оформлять архив перед отправкой. Достаточно указать, какие материалы у вас есть и где они хранятся.",
      "questions": [
        {
          "id": "CONTENT_01",
          "text": "Какие материалы готовы для будущего сайта?",
          "type": "cards",
          "required": true,
          "hint": "Не отмечайте заранее то, что ещё не готово.",
          "options": [
            {
              "value": "plans",
              "label": "Планы и чертежи"
            },
            {
              "value": "visualizations",
              "label": "Визуализации"
            },
            {
              "value": "collages",
              "label": "Коллажи и эскизы"
            },
            {
              "value": "photos",
              "label": "Фотографии реализованных объектов"
            },
            {
              "value": "portrait",
              "label": "Профессиональный портрет"
            },
            {
              "value": "service-texts",
              "label": "Тексты об услугах"
            },
            {
              "value": "project-descriptions",
              "label": "Описания проектов"
            },
            {
              "value": "reviews",
              "label": "Отзывы"
            },
            {
              "value": "certificates",
              "label": "Сертификаты"
            },
            {
              "value": "other",
              "label": "Другое",
              "other": true
            },
            {
              "value": "collecting",
              "label": "Пока собираю",
              "exclusive": true,
              "clarify": true
            }
          ]
        },
        {
          "id": "CONTENT_02",
          "text": "Где хранятся ваши материалы?",
          "type": "checkbox",
          "required": false,
          "options": [
            {
              "value": "computer",
              "label": "На компьютере"
            },
            {
              "value": "cloud",
              "label": "Облачный диск"
            },
            {
              "value": "vk",
              "label": "ВКонтакте"
            },
            {
              "value": "other",
              "label": "Другое",
              "other": true
            }
          ]
        },
        {
          "id": "CONTENT_03",
          "text": "Добавьте ссылки на папки с материалами.",
          "type": "repeat",
          "required": false,
          "hint": "Публичный доступ не обязателен: достаточно предоставить доступ разработчику отдельно.",
          "addLabel": "Добавить папку",
          "itemLabel": "Папка",
          "itemTitleField": "name",
          "collapsible": true,
          "fields": [
            {
              "key": "name",
              "label": "Название папки",
              "type": "text"
            },
            {
              "key": "link",
              "label": "Ссылка",
              "type": "url"
            },
            {
              "key": "comment",
              "label": "Комментарий",
              "type": "text"
            }
          ]
        },
        {
          "id": "CONTENT_04",
          "text": "Насколько систематизирован ваш архив?",
          "type": "radio",
          "required": true,
          "options": [
            {
              "value": "projects",
              "label": "По отдельным проектам"
            },
            {
              "value": "categories",
              "label": "По категориям"
            },
            {
              "value": "partial",
              "label": "Частично"
            },
            {
              "value": "none",
              "label": "Пока без структуры"
            },
            {
              "value": "help",
              "label": "Нужна помощь"
            }
          ]
        },
        {
          "id": "CONTENT_05",
          "text": "Есть ли готовый текст о вас для сайта?",
          "type": "radio",
          "required": false,
          "options": [
            {
              "value": "yes",
              "label": "Да"
            },
            {
              "value": "draft",
              "label": "Есть черновик"
            },
            {
              "value": "no",
              "label": "Нет"
            },
            {
              "value": "help",
              "label": "Нужна помощь"
            }
          ]
        },
        {
          "id": "CONTENT_06",
          "text": "Как удобнее подготовить тексты сайта?",
          "type": "radio",
          "required": true,
          "options": [
            {
              "value": "ready",
              "label": "Предоставлю готовые"
            },
            {
              "value": "source",
              "label": "Предоставлю исходные сведения, разработчик подготовит черновики"
            },
            {
              "value": "joint",
              "label": "Подготовим совместно"
            },
            {
              "value": "discuss",
              "label": "Обсудить",
              "clarify": true
            }
          ]
        },
        {
          "id": "CONTENT_07",
          "text": "Есть ли отзывы клиентов, которые можно разместить с их согласия?",
          "type": "radio",
          "required": false,
          "options": [
            {
              "value": "yes",
              "label": "Да"
            },
            {
              "value": "none",
              "label": "Пока нет"
            },
            {
              "value": "permission",
              "label": "Нужно уточнить разрешение",
              "clarify": true
            },
            {
              "value": "no",
              "label": "Не хочу публиковать"
            }
          ]
        },
        {
          "id": "CONTENT_07_DETAIL",
          "text": "Уточните по отзывам",
          "type": "textarea",
          "required": false,
          "hint": "Сколько отзывов, где они хранятся, есть ли согласие авторов.",
          "showIf": {
            "q": "CONTENT_07",
            "in": [
              "yes",
              "permission"
            ]
          }
        },
        {
          "id": "CONTENT_08",
          "text": "Есть ли профессиональный портрет для сайта?",
          "type": "radio",
          "required": false,
          "options": [
            {
              "value": "yes",
              "label": "Да"
            },
            {
              "value": "plan",
              "label": "Планирую подготовить",
              "clarify": true
            },
            {
              "value": "no-portrait",
              "label": "Предпочитаю сайт без портрета"
            },
            {
              "value": "discuss",
              "label": "Обсудить",
              "clarify": true
            }
          ]
        },
        {
          "id": "CONTENT_09",
          "text": "Какие материалы требуют дополнительной подготовки?",
          "type": "textarea",
          "required": false,
          "hint": "Обработка изображений, оформление проектов, тексты, подбор фотографий, другое."
        }
      ]
    },
    {
      "id": "contacts",
      "num": "06",
      "label": "Контакты и задачи",
      "heading": "Что должен делать ваш сайт?",
      "lead": "Определим, какую пользу должен приносить сайт и как посетители смогут с вами связаться.",
      "questions": [
        {
          "id": "GOAL_01",
          "text": "Какие задачи сайта для вас наиболее важны?",
          "type": "cards",
          "required": true,
          "prefill": [
            "brand",
            "portfolio"
          ],
          "options": [
            {
              "value": "brand",
              "label": "Представить личный бренд"
            },
            {
              "value": "portfolio",
              "label": "Систематизировать портфолио"
            },
            {
              "value": "inquiries",
              "label": "Получать обращения"
            },
            {
              "value": "services",
              "label": "Рассказывать об услугах"
            },
            {
              "value": "share-link",
              "label": "Отправлять ссылку потенциальным клиентам"
            },
            {
              "value": "seo",
              "label": "Привлекать посетителей из поиска"
            },
            {
              "value": "other",
              "label": "Другое",
              "other": true
            }
          ]
        },
        {
          "id": "GOAL_02",
          "text": "Какое действие посетителя сайта для вас наиболее желательно?",
          "type": "radio",
          "required": true,
          "options": [
            {
              "value": "view-portfolio",
              "label": "Посмотреть портфолио"
            },
            {
              "value": "write",
              "label": "Написать мне"
            },
            {
              "value": "request",
              "label": "Оставить заявку"
            },
            {
              "value": "consult",
              "label": "Записаться на консультацию"
            },
            {
              "value": "other",
              "label": "Другое",
              "other": true
            },
            {
              "value": "discuss",
              "label": "Обсудить",
              "clarify": true
            }
          ]
        },
        {
          "id": "GOAL_03",
          "text": "Какие интернет-ресурсы у вас уже есть?",
          "type": "repeat",
          "required": false,
          "addLabel": "Добавить ресурс",
          "itemLabel": "Ресурс",
          "itemTitleField": "name",
          "collapsible": true,
          "defaultItems": [
            {
              "name": "Тестовый ресурс",
              "link": ""
            }
          ],
          "fields": [
            {
              "key": "name",
              "label": "Название ресурса",
              "type": "text"
            },
            {
              "key": "link",
              "label": "Ссылка",
              "type": "url"
            }
          ]
        },
        {
          "id": "GOAL_04",
          "text": "Каким способом потенциальным клиентам удобнее связываться с вами?",
          "type": "checkbox",
          "required": true,
          "options": [
            {
              "value": "vk",
              "label": "ВКонтакте"
            },
            {
              "value": "telegram",
              "label": "Telegram"
            },
            {
              "value": "phone",
              "label": "Телефон"
            },
            {
              "value": "email",
              "label": "Электронная почта"
            },
            {
              "value": "form",
              "label": "Форма заявки на сайте"
            },
            {
              "value": "other",
              "label": "Другое",
              "other": true
            },
            {
              "value": "discuss",
              "label": "Обсудить",
              "exclusive": true,
              "clarify": true
            }
          ]
        },
        {
          "id": "GOAL_05",
          "text": "Какие контакты вы разрешаете опубликовать на сайте?",
          "type": "repeat",
          "required": false,
          "hint": "Для каждого контакта отдельно подтвердите разрешение на публикацию. Без подтверждения данные останутся только для рабочей переписки.",
          "addLabel": "Добавить контакт",
          "itemLabel": "Контакт",
          "itemTitleField": "value",
          "collapsible": true,
          "fields": [
            {
              "key": "method",
              "label": "Способ связи",
              "type": "text"
            },
            {
              "key": "value",
              "label": "Адрес, номер или ссылка",
              "type": "text"
            },
            {
              "key": "consent",
              "label": "Разрешаю опубликовать на сайте",
              "type": "checkbox-one"
            }
          ]
        },
        {
          "id": "GOAL_06",
          "text": "Есть ли у вас собственное доменное имя (адрес сайта)?",
          "type": "radio",
          "required": false,
          "options": [
            {
              "value": "yes",
              "label": "Да"
            },
            {
              "value": "no",
              "label": "Нет"
            },
            {
              "value": "unknown",
              "label": "Не знаю",
              "clarify": true
            }
          ]
        },
        {
          "id": "GOAL_06_DOMAIN",
          "text": "Укажите адрес домена",
          "type": "text",
          "required": false,
          "hint": "Только адрес. Пароли и данные доступа не запрашиваются.",
          "showIf": {
            "q": "GOAL_06",
            "in": [
              "yes"
            ]
          }
        },
        {
          "id": "GOAL_07",
          "text": "Хотели бы вы самостоятельно добавлять новые проекты после запуска?",
          "type": "radio",
          "required": true,
          "options": [
            {
              "value": "yes",
              "label": "Да"
            },
            {
              "value": "dev",
              "label": "Предпочитаю помощь разработчика"
            },
            {
              "value": "unknown",
              "label": "Пока не знаю",
              "clarify": true
            }
          ]
        },
        {
          "id": "GOAL_08",
          "text": "Важно ли, чтобы сайт находили через Яндекс и другие поисковые системы?",
          "type": "radio",
          "required": true,
          "options": [
            {
              "value": "yes",
              "label": "Да"
            },
            {
              "value": "link-only",
              "label": "Пока достаточно ссылки для клиентов"
            },
            {
              "value": "discuss",
              "label": "Хочу обсудить возможности",
              "clarify": true
            }
          ]
        },
        {
          "id": "GOAL_09",
          "text": "Есть ли желаемый срок запуска сайта?",
          "type": "text",
          "required": false,
          "hint": "Дата, период или «Без жёсткого срока»."
        },
        {
          "id": "GOAL_10",
          "text": "Есть ли ориентир по бюджету разработки сайта?",
          "type": "text",
          "required": false,
          "hint": "Можно указать диапазон или «Обсудим после определения объёма»."
        },
        {
          "id": "GOAL_11",
          "text": "Что ещё важно учесть при разработке?",
          "type": "textarea",
          "required": false,
          "hint": "Любые пожелания, вопросы и ограничения."
        }
      ]
    }
  ]
};
