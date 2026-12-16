
<template>
  <section class="w-full py-12 md:py-24 lg:py-8">
    <div class="container px-4 md:px-6">
      <div class="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-4">
        <CardCustom
            v-for="(feature, index) in validFeatures"
            :key="index"
            :to="feature.link"
            class="classnotinuse group flex flex-col items-center text-center p-6 transition-all duration-300 hover:shadow-lg border-2 hover:border-primary/20"
        >
          <CardContentCustom class="flex flex-col items-center">
            <div
                class="mb-6 flex h-28 w-28 shrink-0 items-center justify-center rounded-2xl bg-primary/10 p-3 transition-colors group-hover:bg-primary/20"
            >
              <!-- Lucide / Iconify icon -->
<!--              <Icon
                  v-if="typeof feature.icon === 'string'"
                  :name="feature.icon"
                  class="h-16 w-16 text-primary"
              />-->

              <Icon
                  v-if="typeof feature.icon === 'string'"
                  :name="feature.icon"
                  class="text-primary shrink-0"
                  :style="{ width: '45px', height: '45px' }"
              />

              <!-- Light / dark image icons -->
              <template v-else-if="feature.icon">
                <NuxtImg
                    :src="feature.icon.light"
                    :alt="feature.icon.alt"
                    width="64"
                    height="64"
                    class="h-16 w-16 object-contain dark:hidden"
                />

                <NuxtImg
                    :src="feature.icon.dark"
                    :alt="feature.icon.alt"
                    width="64"
                    height="64"
                    class="hidden h-16 w-16 object-contain dark:block"
                />
              </template>

              <!-- Default fallback -->
              <Icon
                  v-else
                  name="lucide:package"
                  class="h-16 w-16 text-primary"
              />
            </div>

            <h3 class="mb-3 text-xl font-bold group-hover:text-primary transition-colors">
              {{ feature.title }}
            </h3>

            <p class="text-muted-foreground mb-6 flex-1 leading-relaxed text-sm">
              {{ feature.details }}
            </p>

            <!-- Optional Learn more link -->
            <!--
            <NuxtLink
              :to="feature.link"
              class="inline-flex items-center text-sm font-medium text-primary hover:underline group/link"
            >
              Learn more
              <Icon
                name="lucide:arrow-right"
                class="ml-1 h-4 w-4 transition-transform group-hover/link:translate-x-1"
              />
            </NuxtLink>
            -->
          </CardContentCustom>
        </CardCustom>
      </div>
    </div>
  </section>
</template>

<script setup>
import CardContentCustom from "~/components/ui/card/CardContentCustom.vue";
import CardCustom from "~/components/content/CardCustom.vue";

const props = defineProps({
  features: {
    type: Array,
    required: false,
    default: () => [],
  },
});

const validFeatures = computed(() => {
  return props.features.map((feature) => {
    let icon = null;

    if (typeof feature?.icon === "string") {
      // Lucide / Iconify icon name
      icon = feature.icon;
    } else if (feature?.icon && typeof feature.icon === "object") {
      // Existing light/dark image icon
      const light = feature.icon.light || null;
      const dark = feature.icon.dark || light;

      if (light) {
        icon = {
          light,
          dark: dark || light,
          alt: feature.icon.alt || feature.title || "Feature icon",
        };
      }
    }

    return {
      icon,
      title: feature?.title || "Untitled Feature",
      details: feature?.details || "No description available",
      link: feature?.link || "#",
    };
  });
});
</script>