// GENERATED — do not hand-edit. See ../README.md.
// URL → handler mapping for the Post resource. jwtCheck protects every route;
// validate() enforces the zod schemas before handlers run.
import { Router } from 'express';
import middleware from '../../middleware';
import validate from '../../lib/validate';
import postApi from '../api/post';
import { createPostBody, updatePostBody, postIdParams } from '../validators/post';

const router = Router();

router.get('/', middleware.jwtCheck, postApi.getPosts);
router.get('/:id', middleware.jwtCheck, validate({ params: postIdParams }), postApi.getPost);
router.post('/', middleware.jwtCheck, validate({ body: createPostBody }), postApi.createPost);
router.put(
  '/:id',
  middleware.jwtCheck,
  validate({ params: postIdParams, body: updatePostBody }),
  postApi.updatePost,
);
router.delete('/:id', middleware.jwtCheck, validate({ params: postIdParams }), postApi.deletePost);

export default router;
