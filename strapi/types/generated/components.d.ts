import type { Schema, Struct } from '@strapi/strapi';

export interface BlogAuthor extends Struct.ComponentSchema {
  collectionName: 'components_blog_authors';
  info: {
    description: 'The writer shown in the blog post header.';
    displayName: 'Author';
    icon: 'user';
  };
  attributes: {
    avatar: Schema.Attribute.Media<'images'>;
    designation: Schema.Attribute.String;
    name: Schema.Attribute.String;
  };
}

export interface PropertyFeature extends Struct.ComponentSchema {
  collectionName: 'components_property_features';
  info: {
    description: 'One property feature: the value shown on cards and detail pages, and its icon.';
    displayName: 'Feature';
    icon: 'bulletList';
  };
  attributes: {
    icon: Schema.Attribute.Media<'images'>;
    value: Schema.Attribute.String;
  };
}

declare module '@strapi/strapi' {
  export namespace Public {
    export interface ComponentSchemas {
      'blog.author': BlogAuthor;
      'property.feature': PropertyFeature;
    }
  }
}
