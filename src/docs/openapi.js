const openapi = {
  openapi: "3.0.3",
  info: {
    title: "Habous Prayer Times API",
    version: "1.0.0",
    description:
      "واجهة برمجية للوصول إلى مواقيت الصلاة والمدن المغربية اعتماداً على البيانات المنشورة من وزارة الأوقاف والشؤون الإسلامية المغربية."
  },
  servers: [
    {
      url: "/",
      description: "الخادم الحالي"
    }
  ],
  tags: [
    { name: "Cities", description: "المدن المتاحة" },
    { name: "Prayer Times", description: "مواقيت الصلاة" },
    { name: "System", description: "حالة الخدمة" }
  ],
  paths: {
    "/api/v1/available-cities": {
      get: {
        tags: ["Cities"],
        summary: "الحصول على المدن المتاحة",
        description: "يعيد قائمة المدن الموجودة في بيانات وزارة الأوقاف.",
        responses: {
          200: {
            description: "تم جلب المدن بنجاح",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    cities: {
                      type: "array",
                      items: {
                        type: "object",
                        properties: {
                          id: { type: "integer", example: 117 },
                          arabicCityName: { type: "string", example: "أكادير" },
                          frenchCityName: { type: "string", nullable: true },
                          ar: { type: "string", example: "أكادير" },
                          fr: { type: "string", nullable: true }
                        }
                      }
                    },
                    coverage: {
                      $ref: "#/components/schemas/Coverage"
                    }
                  }
                }
              }
            }
          },
          503: {
            description: "بيانات الوزارة غير متاحة حالياً"
          }
        }
      }
    },

    "/api/v1/prayer-times": {
      get: {
        tags: ["Prayer Times"],
        summary: "الحصول على مواقيت الصلاة",
        description: "يعيد مواقيت الصلاة لجميع أيام الشهر المنشور للمدينة المحددة. إذا لم يتم إرسال cityId فسيتم استخدام المدينة رقم 1.",
        parameters: [
          {
            name: "cityId",
            in: "query",
            required: false,
            description: "معرّف المدينة من مسار available-cities",
            schema: {
              type: "integer",
              minimum: 1,
              default: 1,
              example: 117
            }
          }
        ],
        responses: {
          200: {
            description: "مواقيت الصلاة",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    data: {
                      type: "object",
                      properties: {
                        city: {
                          type: "object",
                          properties: {
                            ar: { type: "string", example: "أكادير" },
                            fr: { type: "string", nullable: true }
                          }
                        },
                        timings: {
                          type: "array",
                          items: {
                            $ref: "#/components/schemas/DayTimings"
                          }
                        }
                      }
                    },
                    coverage: {
                      allOf: [
                        { $ref: "#/components/schemas/Coverage" },
                        {
                          type: "object",
                          properties: {
                            source: {
                              type: "string",
                              example: "Ministry of Habous and Islamic Affairs"
                            }
                          }
                        }
                      ]
                    }
                  }
                }
              }
            }
          },
          400: {
            description: "معرّف المدينة غير صالح",
            content: {
              "application/json": {
                example: { message: "Invalid cityId." }
              }
            }
          },
          404: {
            description: "المدينة غير موجودة في البيانات الرسمية",
            content: {
              "application/json": {
                example: {
                  message: "This city ID does not exist in official Habous data."
                }
              }
            }
          },
          503: {
            description: "بيانات المواقيت غير متاحة",
            content: {
              "application/json": {
                example: {
                  message: "Official Habous prayer times are currently unavailable."
                }
              }
            }
          }
        }
      }
    },

    "/api/v1/health": {
      get: {
        tags: ["System"],
        summary: "التحقق من حالة الخدمة",
        responses: {
          200: {
            description: "الخدمة تعمل",
            content: {
              "application/json": {
                example: {
                  status: "ok",
                  service: "Habous Prayer Times API"
                }
              }
            }
          }
        }
      }
    }
  },

  components: {
    schemas: {
      Coverage: {
        type: "object",
        properties: {
          year: { type: "integer", example: 2026 },
          month: { type: "integer", example: 11 },
          timezone: { type: "string", example: "GMT" }
        }
      },
      DayTimings: {
        type: "object",
        properties: {
          date: {
            type: "object",
            properties: {
              readable: { type: "string", example: "1 nov 2026" },
              formatedDate: { type: "string", example: "1-nov-2026" },
              gregorian: {
                type: "object",
                properties: {
                  day: { type: "integer", example: 1 },
                  month: { type: "string", example: "November" },
                  year: { type: "integer", example: 2026 }
                }
              },
              hijri: {
                type: "object",
                properties: {
                  day: { type: "integer", nullable: true },
                  month: { type: "string", nullable: true },
                  year: { type: "integer", nullable: true }
                }
              }
            }
          },
          prayers: {
            type: "object",
            properties: {
              fajr: { type: "string", example: "05:17" },
              sunrise: { type: "string", example: "06:44" },
              dhuhr: { type: "string", example: "12:16" },
              asr: { type: "string", example: "15:12" },
              maghrib: { type: "string", example: "17:39" },
              ishaa: { type: "string", example: "18:54" }
            }
          }
        }
      }
    }
  }
};

export default openapi;
